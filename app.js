// "Raíz de composición": aquí se CREAN los objetos y se CONECTAN entre sí.
// Cada clase recibe lo que necesita por el constructor (inyección de dependencias),
// en lugar de crear sus propias dependencias por dentro. (Ya está listo.)
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");

const AuthService = require("./services/AuthService.js");
const AuthController = require("./controller/AuthController.js");
const AuthMiddleware = require("./middleware/AuthMiddleware.js");
const ItemRepository = require("./controller/ItemRepository.js");
const ItemController = require("./controller/ItemController.js");
const createApiRouter = require("./routes/index.js");
const errorHandler = require("./middleware/errorHandler.js");
const { NotFoundError } = require("./errors/HttpError.js");

/**
 * Construye una aplicación Express NUEVA con todas sus piezas conectadas.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.logs=true] Muestra las peticiones en consola (morgan).
 * @param {Object} [opciones.authMiddleware] Permite reemplazar el middleware (lo usan las pruebas del paso 4).
 */
function createApp({ logs = true, authMiddleware } = {}) {
  const authService = new AuthService();
  const itemRepository = new ItemRepository();

  const app = express();
  if (logs) app.use(morgan("dev"));
  app.use(cors());
  app.use(express.json());

  app.use(
    "/api",
    createApiRouter({
      authController: new AuthController({ authService }),
      authMiddleware: authMiddleware ?? new AuthMiddleware({ authService }),
      itemController: new ItemController({ repositorio: itemRepository }),
    }),
  );

  // Cualquier ruta que no exista termina aquí.
  app.use((req, _res, next) => {
    next(new NotFoundError(`No existe la ruta ${req.method} ${req.originalUrl}`));
  });
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
