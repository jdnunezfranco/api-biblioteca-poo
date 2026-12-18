// ============================================================================
// PASO 5 · AuthMiddleware  (middleware de autenticación y autorización)
// Teoría: lecturas/05-middleware-autenticacion.md
// Instrucciones completas en el README. Verifica con:  npm run test:5
//
// No olvides importar los errores que necesites desde ../errors/HttpError.js
// ============================================================================

class AuthMiddleware {
  #authService;

  // Ya está hecho: recibe el servicio por el constructor (inyección de dependencias).
  constructor({ authService }) {
    this.#authService = authService;
  }

  // TODO 5.1 · authenticate(req, res, next)   → responde "401: no sé quién eres"
  //   1. Lee el encabezado:  req.headers.authorization   (formato:  "Bearer <token>")
  //   2. Si falta, o no empieza con "Bearer", o no trae token → lanza un error 401.
  //   3. Pregunta a this.#authService.verificarToken(token). Devuelve un Usuario o null.
  //      Si es null → lanza un error 401.
  //   4. Si es válido: guarda req.usuario = usuario y req.token = token, y llama a next().
  //
  //   Debe ser una FUNCIÓN FLECHA (campo de clase) para que `this` no se pierda:
  //     authenticate = (req, res, next) => { ... };
  authenticate = (req, res, next) => {
    throw new Error("TODO 5.1: implementa authenticate");
  };

  // TODO 5.2 · requireRole(...roles)   → responde "403: sé quién eres, pero no puedes"
  //   Es una FÁBRICA: no es el middleware, sino una función que DEVUELVE el middleware.
  //     router.post("/", authMiddleware.requireRole("admin"), controller.crear)
  //   El middleware devuelto debe:
  //     - Si no existe req.usuario → error 401.
  //     - Si el usuario NO tiene alguno de los roles pedidos → error 403.
  //       (Usuario ya tiene el método tieneRol(...roles).)
  //     - Si lo tiene → next().
  requireRole = (...roles) => {
    return (req, res, next) => {
      throw new Error("TODO 5.2: implementa requireRole");
    };
  };
}

module.exports = AuthMiddleware;
