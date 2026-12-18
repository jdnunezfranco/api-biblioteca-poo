// Middleware de errores de Express (se reconoce porque tiene 4 parámetros).
// Cualquier error lanzado con `throw` o enviado con `next(error)` llega aquí.
// (Ya está listo.)
const { HttpError } = require("../errors/HttpError.js");

function errorHandler(error, _req, res, _next) {
  let status = 500;

  if (error instanceof HttpError) {
    status = error.status;
  } else if (Number.isInteger(error?.status) && error.status >= 400 && error.status <= 499) {
    // Errores de Express, por ejemplo un JSON mal formado.
    status = error.status;
  }

  if (status === 500) {
    console.error(error);
    return res.status(500).json({ error: "Error interno del servidor" });
  }

  res.status(status).json({ error: error.message });
}

module.exports = errorHandler;
