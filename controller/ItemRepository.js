const MemoryRepository = require("./MemoryRepository.js");
const Libro = require("../models/Libro.js");
const Revista = require("../models/Revista.js");
const { ValidationError } = require("../errors/HttpError.js");

// ============================================================================
// PASO 3 · ItemRepository  (herencia de una clase abstracta + polimorfismo)
// Teoría: lecturas/03-repositorio-metodo-plantilla.md
// Instrucciones completas en el README. Verifica con:  npm run test:3
//
// Lee primero controller/MemoryRepository.js: ahí está la plantilla que vas a completar.
// ============================================================================

// TODO 3.1 · Haz que ItemRepository sea hija de MemoryRepository (extends).
class ItemRepository {
  // TODO 3.2 · Sobrescribe validar(datos). Debe lanzar ValidationError si:
  //            - `datos` no es un objeto (undefined, null, string, arreglo...), o
  //            - `datos.tipo` no es "libro" ni "revista".
  //            (Las reglas de título, autor, etc. ya las valida cada modelo; no las repitas aquí.)
  //
  // TODO 3.3 · Sobrescribe construir(id, datos). Según `datos.tipo` debe devolver:
  //            new Libro({ ...datos, id })   o   new Revista({ ...datos, id })
  //            Pista: puedes usar un switch o una tabla { libro: Libro, revista: Revista }.
}

module.exports = ItemRepository;
