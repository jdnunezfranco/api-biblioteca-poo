// Estas pruebas usan un middleware "falso" que deja pasar todo,
// así que NO dependen de que el paso 5 esté terminado.
const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { iniciarServidor, middlewareAbierto } = require("./helpers.js");

describe("Paso 4 · ItemController y router de ítems", () => {
  let api;

  before(async () => {
    api = await iniciarServidor({ authMiddleware: middlewareAbierto });
  });
  after(() => api.cerrar());

  const libro = { tipo: "libro", titulo: "Clean Code", autor: "Robert C. Martin" };
  const revista = { tipo: "revista", titulo: "Wired", numeroEdicion: 12 };

  test("GET /api/items → 200 con un arreglo (vacío al inicio)", async () => {
    const { status, body } = await api.pedir("GET", "/api/items");
    assert.equal(status, 200);
    assert.deepEqual(body, []);
  });

  test("POST /api/items (libro) → 201 con el ítem creado", async () => {
    const { status, body } = await api.pedir("POST", "/api/items", { body: libro });
    assert.equal(status, 201);
    assert.deepEqual(body, { id: 1, titulo: "Clean Code", disponible: true, tipo: "libro", autor: "Robert C. Martin" });
  });

  test("POST /api/items (revista) → 201", async () => {
    const { status, body } = await api.pedir("POST", "/api/items", { body: revista });
    assert.equal(status, 201);
    assert.equal(body.id, 2);
    assert.equal(body.tipo, "revista");
    assert.equal(body.numeroEdicion, 12);
  });

  test("POST con datos inválidos → 400 con { error }", async () => {
    const sinTitulo = await api.pedir("POST", "/api/items", { body: { tipo: "libro", autor: "X" } });
    assert.equal(sinTitulo.status, 400);
    assert.equal(typeof sinTitulo.body.error, "string");

    const tipoMalo = await api.pedir("POST", "/api/items", { body: { tipo: "dvd", titulo: "X" } });
    assert.equal(tipoMalo.status, 400);

    const sinCuerpo = await api.pedir("POST", "/api/items");
    assert.equal(sinCuerpo.status, 400);
  });

  test("GET /api/items → lista los ítems creados", async () => {
    const { body } = await api.pedir("GET", "/api/items");
    assert.equal(body.length, 2);
  });

  test("GET /api/items/:id → 200 si existe, 404 si no", async () => {
    const ok = await api.pedir("GET", "/api/items/1");
    assert.equal(ok.status, 200);
    assert.equal(ok.body.titulo, "Clean Code");

    const noExiste = await api.pedir("GET", "/api/items/999");
    assert.equal(noExiste.status, 404);
    assert.equal(typeof noExiste.body.error, "string");
  });

  test("PUT /api/items/:id → 200 con el ítem actualizado; 404 si no existe", async () => {
    const ok = await api.pedir("PUT", "/api/items/1", {
      body: { tipo: "libro", titulo: "Clean Architecture", autor: "Robert C. Martin" },
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.id, 1);
    assert.equal(ok.body.titulo, "Clean Architecture");

    const noExiste = await api.pedir("PUT", "/api/items/999", { body: libro });
    assert.equal(noExiste.status, 404);

    const invalido = await api.pedir("PUT", "/api/items/1", { body: { tipo: "libro", titulo: "" } });
    assert.equal(invalido.status, 400);
  });

  test("POST /api/items/:id/prestar → 200 y disponible=false; repetirlo → 409", async () => {
    const ok = await api.pedir("POST", "/api/items/2/prestar");
    assert.equal(ok.status, 200);
    assert.equal(ok.body.disponible, false);

    const repetido = await api.pedir("POST", "/api/items/2/prestar");
    assert.equal(repetido.status, 409);

    const noExiste = await api.pedir("POST", "/api/items/999/prestar");
    assert.equal(noExiste.status, 404);
  });

  test("POST /api/items/:id/devolver → 200 y disponible=true; repetirlo → 409", async () => {
    const ok = await api.pedir("POST", "/api/items/2/devolver");
    assert.equal(ok.status, 200);
    assert.equal(ok.body.disponible, true);

    const repetido = await api.pedir("POST", "/api/items/2/devolver");
    assert.equal(repetido.status, 409);
  });

  test("DELETE /api/items/:id → 200 con el ítem eliminado; luego 404", async () => {
    const ok = await api.pedir("DELETE", "/api/items/2");
    assert.equal(ok.status, 200);
    assert.equal(ok.body.item.titulo, "Wired");

    const despues = await api.pedir("GET", "/api/items/2");
    assert.equal(despues.status, 404);

    const otraVez = await api.pedir("DELETE", "/api/items/2");
    assert.equal(otraVez.status, 404);
  });

  test("una ruta inexistente responde 404 en JSON", async () => {
    const { status, body } = await api.pedir("GET", "/api/no-existe");
    assert.equal(status, 404);
    assert.equal(typeof body.error, "string");
  });
});
