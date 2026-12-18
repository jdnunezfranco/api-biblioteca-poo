const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const MemoryRepository = require("../controller/MemoryRepository.js");
const ItemRepository = require("../controller/ItemRepository.js");
const Libro = require("../models/Libro.js");
const Revista = require("../models/Revista.js");
const { ValidationError, NotFoundError } = require("../errors/HttpError.js");

const datosLibro = (extra = {}) => ({ tipo: "libro", titulo: "Clean Code", autor: "Robert C. Martin", ...extra });
const datosRevista = (extra = {}) => ({ tipo: "revista", titulo: "Wired", numeroEdicion: 10, ...extra });

describe("Paso 3 · ItemRepository: herencia, clase abstracta y polimorfismo", () => {
  test("MemoryRepository es abstracta (ya viene hecha)", () => {
    assert.throws(() => new MemoryRepository(), TypeError);
  });

  test("ItemRepository hereda de MemoryRepository", () => {
    assert.equal(Object.getPrototypeOf(ItemRepository), MemoryRepository);
    assert.ok(new ItemRepository() instanceof MemoryRepository);
  });

  test("create() crea un Libro o una Revista según `tipo` (polimorfismo)", () => {
    const repo = new ItemRepository();
    const l = repo.create(datosLibro());
    const r = repo.create(datosRevista());
    assert.ok(l instanceof Libro, "con tipo 'libro' debe construir un Libro");
    assert.ok(r instanceof Revista, "con tipo 'revista' debe construir una Revista");
    assert.equal(l.id, 1);
    assert.equal(r.id, 2);
  });

  test("validar(): rechaza cuerpos que no son objetos", () => {
    const repo = new ItemRepository();
    assert.throws(() => repo.create(undefined), ValidationError);
    assert.throws(() => repo.create(null), ValidationError);
    assert.throws(() => repo.create("libro"), ValidationError);
    assert.throws(() => repo.create([]), ValidationError);
  });

  test("validar(): rechaza un `tipo` ausente o desconocido", () => {
    const repo = new ItemRepository();
    assert.throws(() => repo.create({ titulo: "X", autor: "Y" }), ValidationError);
    assert.throws(() => repo.create(datosLibro({ tipo: "dvd" })), ValidationError);
    assert.throws(() => repo.create(datosLibro({ tipo: "toString" })), ValidationError);
  });

  test("los errores del modelo se propagan (título vacío, libro sin autor, edición inválida)", () => {
    const repo = new ItemRepository();
    assert.throws(() => repo.create(datosLibro({ titulo: "" })), ValidationError);
    assert.throws(() => repo.create(datosLibro({ autor: undefined })), ValidationError);
    assert.throws(() => repo.create(datosRevista({ numeroEdicion: -1 })), ValidationError);
  });

  test("una creación fallida NO consume ids", () => {
    const repo = new ItemRepository();
    assert.throws(() => repo.create(datosLibro({ titulo: "" })), ValidationError);
    assert.equal(repo.create(datosLibro()).id, 1);
  });

  test("getAll() y getById()", () => {
    const repo = new ItemRepository();
    repo.create(datosLibro());
    repo.create(datosRevista());
    assert.equal(repo.getAll().length, 2);
    assert.equal(repo.getById(2).titulo, "Wired");
    assert.equal(repo.getById("1").titulo, "Clean Code", "el id llega como texto desde la URL");
    assert.throws(() => repo.getById(99), NotFoundError);
    assert.throws(() => repo.getById("abc"), NotFoundError);
  });

  test("update() reemplaza los datos conservando el id (incluso puede cambiar de tipo)", () => {
    const repo = new ItemRepository();
    repo.create(datosLibro());
    const actualizado = repo.update(1, datosRevista({ titulo: "Nueva" }));
    assert.equal(actualizado.id, 1);
    assert.ok(actualizado instanceof Revista);
    assert.equal(repo.getAll().length, 1);
    assert.throws(() => repo.update(99, datosLibro()), NotFoundError);
    assert.throws(() => repo.update(1, datosLibro({ titulo: "" })), ValidationError);
    assert.equal(repo.getById(1).titulo, "Nueva", "una actualización inválida no debe modificar nada");
  });

  test("delete() elimina y devuelve el ítem borrado", () => {
    const repo = new ItemRepository();
    repo.create(datosLibro());
    const borrado = repo.delete(1);
    assert.equal(borrado.titulo, "Clean Code");
    assert.equal(repo.getAll().length, 0);
    assert.throws(() => repo.getById(1), NotFoundError);
    assert.throws(() => repo.delete(1), NotFoundError);
  });

  test("cada repositorio tiene su propio estado (nada compartido entre instancias)", () => {
    const a = new ItemRepository();
    const b = new ItemRepository();
    a.create(datosLibro());
    assert.equal(b.getAll().length, 0);
    assert.equal(b.create(datosLibro()).id, 1);
  });
});
