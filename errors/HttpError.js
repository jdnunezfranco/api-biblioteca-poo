// EJEMPLO DE HERENCIA (ya está listo; léelo antes de programar).
//
// HttpError extiende a Error y agrega un código HTTP.
// Las demás clases extienden a HttpError y solo cambian el código y el mensaje.
// ValidationError extiende a BadRequestError: ¡una cadena de 3 niveles!
//
//   Error -> HttpError -> BadRequestError -> ValidationError

class HttpError extends Error {
  constructor(status, message) {
    super(message); // llama al constructor de Error
    this.name = this.constructor.name; // "NotFoundError", "ValidationError"...
    this.status = status;
  }
}

class BadRequestError extends HttpError {
  constructor(message = "La solicitud no es válida") {
    super(400, message);
  }
}

class UnauthorizedError extends HttpError {
  constructor(message = "Se requiere autenticación") {
    super(401, message);
  }
}

class ForbiddenError extends HttpError {
  constructor(message = "No tienes permiso para realizar esta acción") {
    super(403, message);
  }
}

class NotFoundError extends HttpError {
  constructor(message = "No se encontró el recurso solicitado") {
    super(404, message);
  }
}

class ConflictError extends HttpError {
  constructor(message = "La solicitud entra en conflicto con el estado actual") {
    super(409, message);
  }
}

// Error de las reglas del dominio (por ejemplo, un título vacío).
// Sigue siendo un 400, pero con un nombre que dice mejor qué pasó.
class ValidationError extends BadRequestError {}

module.exports = {
  HttpError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
};
