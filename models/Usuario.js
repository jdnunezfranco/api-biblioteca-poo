// EJEMPLO DE ENCAPSULACIÓN (ya está listo; léelo antes de programar).
//
// Los datos delicados (la contraseña) son campos PRIVADOS (#): desde afuera
// es imposible leerlos. Solo se puede preguntar "¿esta contraseña es la correcta?"
// a través del método verificarPassword().
const crypto = require("node:crypto");

class Usuario {
  // Atributo estático: pertenece a la clase, no a cada objeto.
  static ROLES = ["admin", "lector"];

  #username;
  #rol;
  #salt;
  #hash;

  constructor({ username, password, rol = "lector" }) {
    if (!Usuario.ROLES.includes(rol)) {
      throw new RangeError(`Rol inválido: ${rol}`);
    }
    this.#username = username;
    this.#rol = rol;
    this.#salt = crypto.randomBytes(16);
    this.#hash = crypto.scryptSync(password, this.#salt, 32);
  }

  get username() {
    return this.#username;
  }

  get rol() {
    return this.#rol;
  }

  verificarPassword(password) {
    const intento = crypto.scryptSync(String(password ?? ""), this.#salt, 32);
    return crypto.timingSafeEqual(intento, this.#hash);
  }

  // ¿El usuario tiene alguno de estos roles?  usuario.tieneRol("admin", "lector")
  tieneRol(...roles) {
    return roles.includes(this.#rol);
  }

  // Controla qué se ve cuando el objeto se convierte a JSON: nunca la contraseña.
  toJSON() {
    return { username: this.#username, rol: this.#rol };
  }
}

module.exports = Usuario;
