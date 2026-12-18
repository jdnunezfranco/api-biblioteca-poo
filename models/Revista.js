const Item = require("./Item.js");
const { ValidationError } = require("../errors/HttpError.js");

// ============================================================================
// PASO 2 · Revista  (herencia + polimorfismo)
// Teoría: lecturas/02-herencia-polimorfismo.md
// Instrucciones completas en el README. Verifica con:  npm run test:2
// ============================================================================

// TODO 2.9 · Convierte esta clase en hija de Item (extends).
class Revista {
  // TODO 2.10 · Atributo estático MULTA_POR_DIA = 500.

  // TODO 2.11 · Campo privado #numeroEdicion.

  // TODO 2.12 · constructor({ id, titulo, disponible, numeroEdicion } = {})
  //            Igual que en Libro: super(...) y luego el setter de numeroEdicion.

  // TODO 2.13 · Getter y setter de `numeroEdicion`.
  //            El setter lanza ValidationError si no es un ENTERO mayor o igual a 1.

  // TODO 2.14 · Sobrescribe el getter `tipo`: devuelve "revista".

  // TODO 2.15 · Sobrescribe calcularMulta(diasRetraso): días * MULTA_POR_DIA (0 si es 0 o negativo).

  // TODO 2.16 · Sobrescribe toJSON(): super.toJSON() más `numeroEdicion`.
}

module.exports = Revista;
