// EJEMPLO DE CLASE ABSTRACTA + MÉTODO PLANTILLA (ya está listo; léelo con calma).
//
// MemoryRepository sabe guardar, buscar, actualizar y borrar cosas en memoria,
// pero NO sabe qué cosas son. Esa parte la deben aportar las subclases,
// sobrescribiendo dos métodos:
//
//   validar(datos)       -> revisa que los datos recibidos sean aceptables
//   construir(id, datos) -> crea el objeto concreto (por ejemplo, un Libro)
//
// create() y update() ejecutan siempre los mismos pasos (validar -> construir -> guardar),
// pero cada subclase decide CÓMO validar y construir. Eso es polimorfismo.
//
// Los campos #registros y #siguienteId son privados: ni siquiera las subclases
// pueden tocarlos. Solo se usan a través de los métodos públicos.
const { NotFoundError } = require("../errors/HttpError.js");

class MemoryRepository {
  #registros = new Map();
  #siguienteId = 1;

  constructor() {
    if (new.target === MemoryRepository) {
      throw new TypeError("MemoryRepository es abstracta: crea una subclase");
    }
  }

  getAll() {
    return [...this.#registros.values()];
  }

  getById(id) {
    const registro = this.#registros.get(Number(id));

    if (!registro) {
      throw new NotFoundError(`No existe un registro con id ${id}`);
    }

    return registro;
  }

  create(datos) {
    this.validar(datos);
    // El id solo se consume si construir() tuvo éxito.
    const registro = this.construir(this.#siguienteId, datos);
    this.#registros.set(registro.id, registro);
    this.#siguienteId += 1;
    return registro;
  }

  // PUT: reemplaza los datos pero conserva el id.
  update(id, datos) {
    const actual = this.getById(id);
    this.validar(datos);
    const nuevo = this.construir(actual.id, datos);
    this.#registros.set(nuevo.id, nuevo);
    return nuevo;
  }

  delete(id) {
    const registro = this.getById(id);
    this.#registros.delete(registro.id);
    return registro;
  }

  // ---- Métodos que las subclases DEBEN sobrescribir ----

  validar(_datos) {
    throw new Error("La subclase debe implementar validar(datos)");
  }

  construir(_id, _datos) {
    throw new Error("La subclase debe implementar construir(id, datos)");
  }
}

module.exports = MemoryRepository;
