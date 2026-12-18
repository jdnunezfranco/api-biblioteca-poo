// Estas pruebas leen tu CÓDIGO (sin comentarios) para comprobar que realmente usas
// los mecanismos de POO pedidos, y no un atajo que "pasa las pruebas" sin usarlos.
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function codigo(rutaRelativa) {
  const texto = fs.readFileSync(path.join(__dirname, "..", rutaRelativa), "utf8");
  return texto
    .replace(/\/\*[\s\S]*?\*\//g, "") // comentarios /* ... */
    .replace(/(^|[^:])\/\/.*$/gm, "$1"); // comentarios // ...
}

// Acoplamiento real a una clase hija: importarla, instanciarla o preguntar por ella.
// (Mencionar "Libro" en un mensaje de error NO cuenta.)
const ACOPLADO_A_HIJAS = /require\([^)]*(Libro|Revista)|new\s+(Libro|Revista)\b|instanceof\s+(Libro|Revista)\b/;

describe("Paso 6 · Estructura POO del código", () => {
  test("Item.js: clase abstracta con new.target y campos privados #id, #titulo, #disponible", () => {
    const src = codigo("models/Item.js");
    assert.match(src, /new\.target/, "falta new.target para impedir new Item()");
    assert.match(src, /#id\b/);
    assert.match(src, /#titulo\b/);
    assert.match(src, /#disponible\b/);
    assert.match(src, /\bget\s+titulo\s*\(/, "falta el getter de titulo");
    assert.match(src, /\bset\s+titulo\s*\(/, "falta el setter de titulo");
  });

  test("Item.js: la clase base NO conoce a sus hijas (no la importa, instancia ni usa instanceof)", () => {
    assert.doesNotMatch(codigo("models/Item.js"), ACOPLADO_A_HIJAS);
  });

  test("Libro.js: extends Item, super(...), super.toJSON() y campo privado #autor", () => {
    const src = codigo("models/Libro.js");
    assert.match(src, /class\s+Libro\s+extends\s+Item/);
    assert.match(src, /super\s*\(/);
    assert.match(src, /super\.toJSON\s*\(/);
    assert.match(src, /#autor\b/);
    assert.match(src, /calcularMulta\s*\(/);
  });

  test("Revista.js: extends Item, super(...), super.toJSON() y campo privado #numeroEdicion", () => {
    const src = codigo("models/Revista.js");
    assert.match(src, /class\s+Revista\s+extends\s+Item/);
    assert.match(src, /super\s*\(/);
    assert.match(src, /super\.toJSON\s*\(/);
    assert.match(src, /#numeroEdicion\b/);
    assert.match(src, /calcularMulta\s*\(/);
  });

  test("ItemRepository.js: extends MemoryRepository y sobrescribe validar() y construir()", () => {
    const src = codigo("controller/ItemRepository.js");
    assert.match(src, /class\s+ItemRepository\s+extends\s+MemoryRepository/);
    assert.match(src, /\bvalidar\s*\(/);
    assert.match(src, /\bconstruir\s*\(/);
  });

  test("ItemController.js: no conoce los tipos concretos (no importa ni instancia Libro/Revista)", () => {
    assert.doesNotMatch(codigo("controller/ItemController.js"), ACOPLADO_A_HIJAS);
  });

  test("ItemController.js: usa el repositorio recibido por constructor (campo privado)", () => {
    const src = codigo("controller/ItemController.js");
    assert.match(src, /#repositorio\b/);
    assert.match(src, /constructor\s*\(/);
  });

  test("AuthMiddleware.js: usa AuthService inyectado (campo privado) y los errores HTTP propios", () => {
    const src = codigo("middleware/AuthMiddleware.js");
    assert.match(src, /#authService\b/);
    assert.match(src, /UnauthorizedError/);
    assert.match(src, /ForbiddenError/);
    assert.match(src, /verificarToken\s*\(/, "debes usar authService.verificarToken()");
  });

  test("routes/items.js: aplica authenticate y requireRole del middleware", () => {
    const src = codigo("routes/items.js");
    assert.match(src, /authenticate/);
    assert.match(src, /requireRole\s*\(/);
  });
});
