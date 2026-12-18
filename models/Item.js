const { ValidationError, ConflictError } = require("../errors/HttpError.js");

// ============================================================================
// PASO 1 · Clase abstracta Item  (abstracción + encapsulación)
// Teoría: lecturas/01-clases-abstraccion-encapsulacion.md
// Instrucciones completas en el README. Verifica con:  npm run test:1
// ============================================================================

class Item {
  // TODO 1.1 · Declara los tres campos PRIVADOS: #id, #titulo y #disponible.

  constructor({ id, titulo, disponible = true } = {}) {
    // TODO 1.2 · Item es ABSTRACTA: no debe poder instanciarse con `new Item(...)`.
    //           Pista: new.target. Si es Item, lanza un TypeError.

    // TODO 1.3 · `disponible` debe ser booleano; si no, lanza ValidationError.

    // TODO 1.4 · Guarda #id y #disponible.
    //           El título guárdalo con el SETTER (this.titulo = titulo) para reutilizar su validación.
  }

  // TODO 1.5 · Getter `id`. Es de SOLO LECTURA: no escribas setter.

  // TODO 1.6 · Getter y setter de `titulo`.
  //           El setter lanza ValidationError("El título es obligatorio") si no es un string
  //           o está vacío (o solo espacios), y guarda el valor con trim().

  // TODO 1.7 · Getter `disponible`. También de SOLO LECTURA.

  // TODO 1.8 · Método prestar(): si ya está prestado lanza ConflictError; si no, queda no disponible.

  // TODO 1.9 · Método devolver(): si ya está disponible lanza ConflictError; si no, queda disponible.

  // TODO 1.10 · Miembros ABSTRACTOS (las hijas deben sobrescribirlos). Si alguien los usa sin
  //            sobrescribirlos, deben lanzar un Error:
  //              get tipo()
  //              calcularMulta(diasRetraso)

  // TODO 1.11 · toJSON(): devuelve { id, titulo, disponible, tipo }.
  //            (Los campos privados no se convierten a JSON solos.)
}

module.exports = Item;
