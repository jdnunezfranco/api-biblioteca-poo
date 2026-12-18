// EJEMPLO DE CONTROLLER (ya está listo; úsalo como modelo para ItemController).
//
// Fíjate en dos cosas:
//  1. Recibe lo que necesita por el CONSTRUCTOR (composición / inyección de dependencias).
//  2. Los métodos son "campos de flecha" (login = (req, res) => {...}).
//     Así `this` siempre apunta al controller, aunque Express llame al método suelto.
//     Con un método normal, `this` sería undefined y fallaría al usar this.#authService.
//
// No hay try/catch: si algo lanza un error, Express lo envía al errorHandler.
const { BadRequestError } = require("../errors/HttpError.js");

class AuthController {
  #authService;

  constructor({ authService }) {
    this.#authService = authService;
  }

  login = (req, res) => {
    const { username, password } = req.body ?? {};

    if (typeof username !== "string" || typeof password !== "string") {
      throw new BadRequestError("username y password son obligatorios");
    }

    const { token, usuario } = this.#authService.login(username, password);
    res.json({ token, usuario });
  };

  // Estas dos rutas son protegidas: dependen de que tu middleware
  // haya puesto req.usuario y req.token.
  perfil = (req, res) => {
    res.json(req.usuario);
  };

  logout = (req, res) => {
    this.#authService.logout(req.token);
    res.json({ message: "Sesión cerrada" });
  };
}

module.exports = AuthController;
