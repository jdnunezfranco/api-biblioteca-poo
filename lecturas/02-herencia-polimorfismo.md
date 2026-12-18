# Lectura 2 — Herencia y polimorfismo

⏱ 25 minutos · Léela antes del **Paso 2** (`Libro` y `Revista`).

---

## 1. Herencia (repaso de ES6: `extends` y `super`)

La herencia permite que una clase **hija** reutilice lo de una clase **padre** y agregue o cambie lo suyo. Úsala cuando se cumpla la frase **"es un"**: un `Gerente` *es un* `Empleado`; un `Libro` *es un* `Item`.

```js
class Empleado {
  constructor(nombre, salario) {
    this.nombre = nombre;
    this.salario = salario;
  }
  descripcion() { return `${this.nombre} gana ${this.salario}`; }
}

class Gerente extends Empleado {
  constructor(nombre, salario, area) {
    super(nombre, salario);   // ← ejecuta el constructor del padre
    this.area = area;
  }
}

const g = new Gerente("Ana", 5000, "Ventas");
g.descripcion();   // "Ana gana 5000"  ← heredado, no lo escribiste en Gerente
```

### Reglas de `super(...)`

- En el constructor de una hija **debes** llamar a `super(...)` **antes** de usar `this`. Si no:

  ```
  ReferenceError: Must call super constructor in derived class before accessing 'this'
  ```
- Le pasas al padre **lo que el padre necesita** (en tu caso `id`, `titulo` y `disponible`). La hija se encarga solo de lo suyo (`autor`).
- Si la hija no define constructor, JavaScript usa uno por defecto que simplemente pasa todo al padre.

### ¿Qué se hereda y qué no?

| Se hereda | No se hereda |
| --- | --- |
| Métodos y getters/setters públicos | Los campos privados `#` del padre |

Esto último es clave: **`Libro` no puede leer `#titulo` de `Item`**. Si intenta `this.#titulo` dentro de `Libro`, es un `SyntaxError` (esa clase no lo declaró). Para usarlo debe pasar por el **getter público** `this.titulo`. Es encapsulación: cada clase protege lo suyo, incluso de sus hijas.

---

## 2. Sobrescribir métodos y usar `super.método()`

Una hija puede **sobrescribir** (override) un método del padre dando su propia versión. Dentro de ella, `super.metodo()` permite **reutilizar** la versión del padre en lugar de reescribirla.

```js
class Gerente extends Empleado {
  // ...
  descripcion() {
    return super.descripcion() + ` y dirige ${this.area}`;
  }
}

g.descripcion();   // "Ana gana 5000 y dirige Ventas"
```

Esto evita copiar y pegar. Lo vas a necesitar en `toJSON()`:

```js
toJSON() {
  return { ...super.toJSON(), autor: this.#autor };
}
```

### El spread de objetos `{ ...otro }` (NUEVO)

En ES6 viste el spread con arreglos. También funciona con objetos: copia las propiedades de uno dentro de otro.

```js
const a = { x: 1, y: 2 };
const b = { ...a, z: 3 };      // { x: 1, y: 2, z: 3 }
const c = { ...a, x: 99 };     // { x: 99, y: 2 }  ← lo que va después gana
```

Por eso `{ ...super.toJSON(), autor }` significa "todo lo que ya devolvía el padre, más el autor".

---

## 3. Atributos y métodos estáticos (`static`)

En ES6 viste métodos `static`. También existen **campos** estáticos: pertenecen a la **clase**, no a cada objeto, y se leen con el nombre de la clase.

```js
class Descuento {
  static PORCENTAJE = 10;           // un solo valor para toda la clase

  calcular(precio) {
    return precio - (precio * Descuento.PORCENTAJE) / 100;
  }
}

Descuento.PORCENTAJE;               // 10  (se accede por la clase, no por una instancia)
```

Son ideales para constantes que comparten todos los objetos, como la tarifa de multa de `Libro` y de `Revista`.

---

## 4. Polimorfismo (NUEVO)

**Poli = muchas, morfo = formas.** Es la capacidad de enviar el **mismo mensaje** a objetos distintos y que cada uno responda **a su manera**.

```js
class Figura {
  area() { throw new Error("La subclase debe implementarlo"); }
}
class Cuadrado extends Figura {
  constructor(lado) { super(); this.lado = lado; }
  area() { return this.lado ** 2; }
}
class Circulo extends Figura {
  constructor(radio) { super(); this.radio = radio; }
  area() { return Math.PI * this.radio ** 2; }
}

const figuras = [new Cuadrado(2), new Circulo(1), new Cuadrado(3)];

// Sin polimorfismo: un if por cada tipo (frágil)
let total = 0;
for (const f of figuras) {
  if (f instanceof Cuadrado) total += f.lado ** 2;
  else if (f instanceof Circulo) total += Math.PI * f.radio ** 2;
  // ¡y si agregan Triangulo, hay que acordarse de editar aquí!
}

// Con polimorfismo: cada objeto sabe su propia respuesta
const total2 = figuras.reduce((suma, f) => suma + f.area(), 0);
```

La segunda versión **no pregunta el tipo**. Mañana puedes agregar `Triangulo extends Figura` con su `area()` y ese código **no cambia**. Esa es la gran ventaja: las clases nuevas se agregan sin modificar el código que ya funciona.

En tu proyecto: `calcularMulta(dias)` existe en `Item` (abstracto), y `Libro` y `Revista` lo sobrescriben con tarifas distintas. Quien llama no necesita saber qué tipo de ítem tiene.

### Getters polimórficos

Un getter se sobrescribe igual que un método. `Item` define `get tipo()` abstracto; `Libro` lo sobrescribe y devuelve `"libro"`.

---

## 5. La cadena de herencia y `instanceof`

Como `class` es azúcar sobre prototipos (ES6), las clases forman una **cadena**: `Gerente` → `Empleado` → `Object`. De ahí que:

```js
g instanceof Gerente;                         // true
g instanceof Empleado;                        // true  (un Gerente ES UN Empleado)
Object.getPrototypeOf(Gerente) === Empleado;  // true  ← el padre directo
```

Algunas pruebas usan `Object.getPrototypeOf(Libro) === Item` para confirmar que de verdad escribiste `extends Item`.

---

## 6. Orden de validación en el constructor

```js
constructor({ id, titulo, disponible, autor } = {}) {
  super({ id, titulo, disponible });   // 1) el padre valida lo suyo (si falla, nada se crea)
  this.autor = autor;                  // 2) la hija valida lo suyo con su setter
}
```

El `= {}` de los parámetros evita un error si alguien llama `new Libro()` sin argumentos.

---

## ✅ Para comprobar que entendiste

1. ¿Qué pasa si en el constructor de la hija usas `this` antes de `super(...)`?
2. ¿Puede `Libro` leer `this.#titulo`, declarado en `Item`? ¿Cómo accede al título?
3. ¿Qué evita `{ ...super.toJSON(), autor }` en comparación con escribir los campos de `Item` otra vez?
4. Tienes `[libro, revista, libro]`. Escribe en una línea cómo sumar las multas de 3 días sin preguntar el tipo.
5. ¿Dónde guardarías la tarifa de multa de `Libro` para que sea una constante de la clase?

<details>
<summary>Ver respuestas</summary>

1. `ReferenceError: Must call super constructor in derived class before accessing 'this'`.
2. No: el `#` es privado de `Item`. Accede con el getter público `this.titulo`.
3. Evita **duplicar** código: si `Item` cambia sus campos, `Libro` se actualiza solo.
4. `items.reduce((suma, i) => suma + i.calcularMulta(3), 0)`
5. En un campo estático: `static MULTA_POR_DIA = 1000;` y se usa como `Libro.MULTA_POR_DIA`.
</details>

### Errores típicos de este paso

| Mensaje / síntoma | Causa |
| --- | --- |
| `Must call super constructor...` | Falta `super(...)` o está después de usar `this` |
| `Class extends value undefined is not a constructor or null` | Olvidaste `module.exports = Item` en `Item.js`, o la ruta del `require` está mal |
| `Libro` no hereda nada | Olvidaste `extends Item` |
| `autor` queda `undefined` en el JSON | `toJSON()` de `Libro` no agrega `autor` |
