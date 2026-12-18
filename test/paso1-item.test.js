const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const Item = require("../models/Item.js");
const { ValidationError, ConflictError } = require("../errors/HttpError.js");

// Item es abstracta, así que probamos con subclases hechas solo para estas pruebas.
class ItemDePrueba extends Item {
  get tipo() {
    return "prueba";
  }
  calcularMulta(dias) {
    return dias * 10;
  }
}
class SinImplementar extends Item {}

const crear = (extra = {}) => new ItemDePrueba({ id: 1, titulo: "Clean Code", ...extra });

describe("Paso 1 · Item: abstracción y encapsulación", () => {
  test("Item es abstracta: new Item() lanza TypeError (usa new.target)", () => {
    assert.throws(() => new Item({ id: 1, titulo: "X" }), TypeError);
  });

  test("una subclase sí se puede instanciar", () => {
    assert.doesNotThrow(() => crear());
  });

  test("los campos son privados (#): no existen como propiedades del objeto", () => {
    assert.deepEqual(Object.keys(crear()), [], "Usa #id, #titulo y #disponible, no this.id ni this._id");
  });

  test("getters: id, titulo y disponible (por defecto true)", () => {
    const item = crear();
    assert.equal(item.id, 1);
    assert.equal(item.titulo, "Clean Code");
    assert.equal(item.disponible, true);
    assert.equal(crear({ disponible: false }).disponible, false);
  });

  test("id es de solo lectura (no hay setter)", () => {
    const item = crear();
    try {
      item.id = 99;
    } catch {
      // en modo estricto asignar a un getter lanza TypeError; también es correcto
    }
    assert.equal(item.id, 1);
  });

  test("disponible no se puede cambiar desde afuera (solo con prestar/devolver)", () => {
    const item = crear();
    try {
      item.disponible = false;
    } catch {
      // idem
    }
    assert.equal(item.disponible, true);
  });

  test("el setter de titulo valida y recorta espacios (trim)", () => {
    const item = crear();
    item.titulo = "  Refactoring  ";
    assert.equal(item.titulo, "Refactoring");
    assert.throws(() => {
      item.titulo = "   ";
    }, ValidationError);
    assert.throws(() => {
      item.titulo = 123;
    }, ValidationError);
    assert.equal(item.titulo, "Refactoring", "un título inválido no debe cambiar el valor guardado");
  });

  test("el constructor también valida el título (reutiliza el setter)", () => {
    assert.throws(() => new ItemDePrueba({ id: 1 }), ValidationError);
    assert.throws(() => new ItemDePrueba({ id: 1, titulo: "" }), ValidationError);
  });

  test("disponible debe ser booleano", () => {
    assert.throws(() => crear({ disponible: "si" }), ValidationError);
  });

  test("prestar() marca como no disponible y no se puede prestar dos veces (ConflictError)", () => {
    const item = crear();
    item.prestar();
    assert.equal(item.disponible, false);
    assert.throws(() => item.prestar(), ConflictError);
  });

  test("devolver() marca como disponible y no se puede devolver algo ya disponible (ConflictError)", () => {
    const item = crear();
    assert.throws(() => item.devolver(), ConflictError);
    item.prestar();
    item.devolver();
    assert.equal(item.disponible, true);
  });

  test("método abstracto: calcularMulta() y tipo lanzan Error si la subclase no los implementa", () => {
    const sin = new SinImplementar({ id: 1, titulo: "X" });
    assert.throws(() => sin.calcularMulta(1), Error);
    assert.throws(() => sin.tipo, Error);
  });

  test("toJSON() publica id, titulo, disponible y tipo", () => {
    assert.deepEqual(JSON.parse(JSON.stringify(crear())), {
      id: 1,
      titulo: "Clean Code",
      disponible: true,
      tipo: "prueba",
    });
  });
});
