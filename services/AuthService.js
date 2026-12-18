// Servicio de autenticación (ya está listo; lo usará tu middleware).
//
// NOTA: es una versión DIDÁCTICA. Los usuarios y las sesiones viven en memoria.
// En un proyecto real se usarían una base de datos y JWT u otro mecanismo estándar.
const crypto = require("node:crypto");
const Usuario = require("../models/Usuario.js");
const { UnauthorizedError } = require("../errors/HttpError.js");

class AuthService {
  #usuarios = new Map(); // username -> Usuario
  #sesiones = new Map(); // token -> { username, expiraEn }
  #ttlMs;

  constructor({ ttlMs = 60 * 60 * 1000 } = {}) {
    this.#ttlMs = ttlMs;

    // Usuarios de prueba:
    //   admin  / admin123   -> puede todo
    //   lector / lector123  -> solo consultar y prestar
    this.registrar(new Usuario({ username: "admin", password: "admin123", rol: "admin" }));
    this.registrar(new Usuario({ username: "lector", password: "lector123", rol: "lector" }));
  }

  registrar(usuario) {
    this.#usuarios.set(usuario.username, usuario);
  }

  /** Devuelve { token, usuario } o lanza UnauthorizedError. */
  login(username, password) {
    const usuario = this.#usuarios.get(username);

    if (!usuario || !usuario.verificarPassword(password)) {
      throw new UnauthorizedError("Credenciales inválidas");
    }

    const token = crypto.randomBytes(24).toString("hex");
    this.#sesiones.set(token, { username, expiraEn: Date.now() + this.#ttlMs });
    return { token, usuario };
  }

  /** Devuelve el Usuario dueño del token, o null si no existe o ya expiró. */
  verificarToken(token) {
    const sesion = this.#sesiones.get(token);
    if (!sesion) return null;

    if (sesion.expiraEn <= Date.now()) {
      this.#sesiones.delete(token);
      return null;
    }

    return this.#usuarios.get(sesion.username) ?? null;
  }

  /** Cierra la sesión. Devuelve true si el token existía. */
  logout(token) {
    return this.#sesiones.delete(token);
  }
}

module.exports = AuthService;
