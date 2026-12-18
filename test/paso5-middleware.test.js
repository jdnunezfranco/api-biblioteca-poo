const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const AuthMiddleware = require("../middleware/AuthMiddleware.js");
const AuthService = require("../services/AuthService.js");
const { UnauthorizedError, ForbiddenError } = require("../errors/HttpError.js");
const { iniciarServidor, obtenerToken } = require("./helpers.js");

/**
 * Ejecuta un middleware con una petición simulada y devuelve cómo terminó:
 *   { siguio: true }            -> llamó a next() sin error
 *   { siguio: true, error }     -> llamó a next(error)
 *   { error }                   -> lanzó el error con throw
 */
function ejecutar(middleware, req) {
  return new Promise((resolve, reject) => {
    const temporizador = setTimeout(
      () => reject(new Error("El middleware no llamó a next() ni lanzó un error (se quedó colgado)")),
      1000,
    );
    const terminar = (resultado) => {
      clearTimeout(temporizador);
      resolve(resultado);
    };
    try {
      middleware(req, {}, (error) => terminar({ siguio: true, error }));
    } catch (error) {
      terminar({ error });
    }
  });
}

const conCabecera = (authorization) => ({ headers: authorization ? { authorization } : {} });

describe("Paso 5 · AuthMiddleware (pruebas unitarias)", () => {
  const authService = new AuthService();
  const { authenticate, requireRole } = new AuthMiddleware({ authService });
  // OJO: se extraen las funciones del objeto. Si usaste métodos normales en lugar de
  // funciones flecha, aquí `this` se pierde y la prueba falla. Es a propósito.

  const tokenAdmin = authService.login("admin", "admin123").token;

  test("authenticate: sin cabecera Authorization → UnauthorizedError (401)", async () => {
    const { error } = await ejecutar(authenticate, conCabecera());
    assert.ok(error instanceof UnauthorizedError);
  });

  test("authenticate: esquema distinto de Bearer → 401", async () => {
    const { error } = await ejecutar(authenticate, conCabecera(`Basic ${tokenAdmin}`));
    assert.ok(error instanceof UnauthorizedError);
  });

  test("authenticate: 'Bearer' sin token → 401", async () => {
    const { error } = await ejecutar(authenticate, conCabecera("Bearer"));
    assert.ok(error instanceof UnauthorizedError);
  });

  test("authenticate: token inventado → 401", async () => {
    const { error } = await ejecutar(authenticate, conCabecera("Bearer abc123"));
    assert.ok(error instanceof UnauthorizedError);
  });

  test("authenticate: token válido → llama a next() sin error y deja req.usuario y req.token", async () => {
    const req = conCabecera(`Bearer ${tokenAdmin}`);
    const { siguio, error } = await ejecutar(authenticate, req);
    assert.equal(error, undefined);
    assert.equal(siguio, true);
    assert.equal(req.usuario.username, "admin");
    assert.equal(req.token, tokenAdmin);
  });

  test("requireRole devuelve una función (es una fábrica de middlewares)", () => {
    assert.equal(typeof requireRole("admin"), "function");
  });

  test("requireRole: sin req.usuario → 401", async () => {
    const { error } = await ejecutar(requireRole("admin"), {});
    assert.ok(error instanceof UnauthorizedError);
  });

  test("requireRole: rol permitido → next() sin error", async () => {
    const req = { usuario: authService.verificarToken(tokenAdmin) };
    const { siguio, error } = await ejecutar(requireRole("admin"), req);
    assert.equal(siguio, true);
    assert.equal(error, undefined);
  });

  test("requireRole: rol no permitido → ForbiddenError (403)", async () => {
    const tokenLector = authService.login("lector", "lector123").token;
    const req = { usuario: authService.verificarToken(tokenLector) };
    const { error } = await ejecutar(requireRole("admin"), req);
    assert.ok(error instanceof ForbiddenError);
  });

  test("requireRole acepta varios roles", async () => {
    const tokenLector = authService.login("lector", "lector123").token;
    const req = { usuario: authService.verificarToken(tokenLector) };
    const { siguio, error } = await ejecutar(requireRole("admin", "lector"), req);
    assert.equal(siguio, true);
    assert.equal(error, undefined);
  });
});

describe("Paso 5 · Rutas protegidas (pruebas de integración)", () => {
  let api;
  let tokenAdmin;
  let tokenLector;
  const libro = { tipo: "libro", titulo: "Clean Code", autor: "Robert C. Martin" };

  before(async () => {
    api = await iniciarServidor();
    tokenAdmin = await obtenerToken(api.pedir, "admin", "admin123");
    tokenLector = await obtenerToken(api.pedir, "lector", "lector123");
  });
  after(() => api.cerrar());

  test("POST /api/auth/login con credenciales incorrectas → 401", async () => {
    const { status } = await api.pedir("POST", "/api/auth/login", {
      body: { username: "admin", password: "mala" },
    });
    assert.equal(status, 401);
  });

  test("POST /api/auth/login sin datos → 400", async () => {
    const { status } = await api.pedir("POST", "/api/auth/login", { body: {} });
    assert.equal(status, 400);
  });

  test("GET /api/auth/perfil con token → 200 y no filtra la contraseña", async () => {
    const { status, body, texto } = await api.pedir("GET", "/api/auth/perfil", { token: tokenAdmin });
    assert.equal(status, 200);
    assert.deepEqual(body, { username: "admin", rol: "admin" });
    assert.doesNotMatch(texto, /admin123/);
  });

  test("GET /api/items sin token → 401", async () => {
    const { status, body } = await api.pedir("GET", "/api/items");
    assert.equal(status, 401);
    assert.equal(typeof body.error, "string");
  });

  test("GET /api/items con token inválido → 401", async () => {
    const { status } = await api.pedir("GET", "/api/items", { token: "token-falso" });
    assert.equal(status, 401);
  });

  test("lector: puede consultar (200)", async () => {
    const { status } = await api.pedir("GET", "/api/items", { token: tokenLector });
    assert.equal(status, 200);
  });

  test("lector: NO puede crear, actualizar ni eliminar (403)", async () => {
    const crear = await api.pedir("POST", "/api/items", { token: tokenLector, body: libro });
    assert.equal(crear.status, 403);

    const actualizar = await api.pedir("PUT", "/api/items/1", { token: tokenLector, body: libro });
    assert.equal(actualizar.status, 403);

    const eliminar = await api.pedir("DELETE", "/api/items/1", { token: tokenLector });
    assert.equal(eliminar.status, 403);
  });

  test("sin token, crear sigue dando 401 (no 403)", async () => {
    const { status } = await api.pedir("POST", "/api/items", { body: libro });
    assert.equal(status, 401);
  });

  test("admin: crea (201), actualiza (200) y elimina (200)", async () => {
    const creado = await api.pedir("POST", "/api/items", { token: tokenAdmin, body: libro });
    assert.equal(creado.status, 201);

    const actualizado = await api.pedir("PUT", `/api/items/${creado.body.id}`, {
      token: tokenAdmin,
      body: { ...libro, titulo: "Clean Architecture" },
    });
    assert.equal(actualizado.status, 200);

    const eliminado = await api.pedir("DELETE", `/api/items/${creado.body.id}`, { token: tokenAdmin });
    assert.equal(eliminado.status, 200);
  });

  test("lector: sí puede prestar y devolver", async () => {
    const creado = await api.pedir("POST", "/api/items", { token: tokenAdmin, body: libro });
    const id = creado.body.id;

    const prestado = await api.pedir("POST", `/api/items/${id}/prestar`, { token: tokenLector });
    assert.equal(prestado.status, 200);
    assert.equal(prestado.body.disponible, false);

    const devuelto = await api.pedir("POST", `/api/items/${id}/devolver`, { token: tokenLector });
    assert.equal(devuelto.status, 200);
  });

  test("prestar sin token → 401", async () => {
    const { status } = await api.pedir("POST", "/api/items/1/prestar");
    assert.equal(status, 401);
  });

  test("logout invalida el token", async () => {
    const token = await obtenerToken(api.pedir, "lector", "lector123");

    const antes = await api.pedir("GET", "/api/auth/perfil", { token });
    assert.equal(antes.status, 200);

    const salir = await api.pedir("POST", "/api/auth/logout", { token });
    assert.equal(salir.status, 200);

    const despues = await api.pedir("GET", "/api/auth/perfil", { token });
    assert.equal(despues.status, 401);
  });
});
