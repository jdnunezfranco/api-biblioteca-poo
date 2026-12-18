const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const Item = require("../models/Item.js");
const Libro = require("../models/Libro.js");
const Revista = require("../models/Revista.js");
const { ValidationError } = require("../errors/HttpError.js");

const libro = (extra = {}) => new Libro({ id: 1, titulo: "Clean Code", autor: "Robert C. Martin", ...extra });
const revista = (extra = {}) => new Revista({ id: 2, titulo: "National Geographic", numeroEdicion: 150, ...extra });

describe("Paso 2 · Libro y Revista: herencia y polimorfismo", () => {
  test("Libro y Revista heredan de Item", () => {
    assert.equal(Object.getPrototypeOf(Libro), Item, "Libro debe hacer `extends Item`");
    assert.equal(Object.getPrototypeOf(Revista), Item, "Revista debe hacer `extends Item`");
    assert.ok(libro() instanceof Item);
    assert.ok(revista() instanceof Item);
  });

  test("heredan lo de Item: id, titulo, disponible, prestar() y devolver()", () => {
    const l = libro();
    assert.equal(l.id, 1);
    assert.equal(l.titulo, "Clean Code");
    assert.equal(l.disponible, true);
    l.prestar();
    assert.equal(l.disponible, false);
  });

  test("Libro tiene autor (privado, con getter y validación)", () => {
    const l = libro();
    assert.equal(l.autor, "Robert C. Martin");
    assert.throws(() => libro({ autor: "" }), ValidationError);
    assert.throws(() => libro({ autor: undefined }), ValidationError);
    assert.throws(() => {
      l.autor = "  ";
    }, ValidationError);
    assert.deepEqual(Object.keys(l), [], "autor debe ser un campo privado (#autor)");
  });

  test("Revista tiene numeroEdicion: entero >= 1", () => {
    assert.equal(revista().numeroEdicion, 150);
    assert.throws(() => revista({ numeroEdicion: 0 }), ValidationError);
    assert.throws(() => revista({ numeroEdicion: 2.5 }), ValidationError);
    assert.throws(() => revista({ numeroEdicion: "10" }), ValidationError);
    assert.throws(() => revista({ numeroEdicion: undefined }), ValidationError);
  });

  test("el título se sigue validando desde las hijas (super(...) bien usado)", () => {
    assert.throws(() => libro({ titulo: "" }), ValidationError);
    assert.throws(() => revista({ titulo: "  " }), ValidationError);
  });

  test("tipo: 'libro' y 'revista'", () => {
    assert.equal(libro().tipo, "libro");
    assert.equal(revista().tipo, "revista");
  });

  test("polimorfismo: calcularMulta() — Libro $1000/día, Revista $500/día", () => {
    assert.equal(libro().calcularMulta(3), 3000);
    assert.equal(revista().calcularMulta(3), 1500);
  });

  test("calcularMulta(0) y días negativos devuelven 0", () => {
    assert.equal(libro().calcularMulta(0), 0);
    assert.equal(libro().calcularMulta(-5), 0);
    assert.equal(revista().calcularMulta(-1), 0);
  });

  test("polimorfismo en acción: una lista mixta se procesa SIN preguntar el tipo", () => {
    const items = [libro(), revista(), libro()];
    const multas = items.map((item) => item.calcularMulta(2));
    assert.deepEqual(multas, [2000, 1000, 2000]);
  });

  test("toJSON() de Libro incluye lo de Item (super.toJSON) más autor", () => {
    assert.deepEqual(JSON.parse(JSON.stringify(libro())), {
      id: 1,
      titulo: "Clean Code",
      disponible: true,
      tipo: "libro",
      autor: "Robert C. Martin",
    });
  });

  test("toJSON() de Revista incluye lo de Item más numeroEdicion", () => {
    assert.deepEqual(JSON.parse(JSON.stringify(revista())), {
      id: 2,
      titulo: "National Geographic",
      disponible: true,
      tipo: "revista",
      numeroEdicion: 150,
    });
  });
});
