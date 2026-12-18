const Item = require("./Item.js");
const { ValidationError } = require("../errors/HttpError.js");

// ============================================================================
// PASO 2 · Libro  (herencia + polimorfismo)
// Teoría: lecturas/02-herencia-polimorfismo.md
// Instrucciones completas en el README. Verifica con:  npm run test:2
// ============================================================================

// TODO 2.1 · Convierte esta clase en hija de Item (extends).
class Libro {
  // TODO 2.2 · Atributo estático MULTA_POR_DIA = 1000.

  // TODO 2.3 · Campo privado #autor.

  // TODO 2.4 · constructor({ id, titulo, disponible, autor } = {})
  //           Llama a super(...) con lo que le corresponde a Item y luego guarda el autor
  //           usando su setter.

  // TODO 2.5 · Getter y setter de `autor`.
  //           El setter lanza ValidationError("El autor es obligatorio") si no es un string
  //           con contenido, y guarda con trim().

  // TODO 2.6 · Sobrescribe el getter `tipo`: devuelve "libro".

  // TODO 2.7 · Sobrescribe calcularMulta(diasRetraso): días * MULTA_POR_DIA.
  //           Si los días son 0 o negativos, la multa es 0.

  // TODO 2.8 · Sobrescribe toJSON(): reutiliza el de la clase padre (super.toJSON()) y agrega `autor`.
}

module.exports = Libro;
