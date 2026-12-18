# Lectura 1 — Clases, abstracción y encapsulación

⏱ 25 minutos · Léela antes del **Paso 1** (`Item`).

---

## 1. Repaso: clases en JavaScript (lo viste en ES6)

Una clase es un molde; `new` crea objetos a partir de él. El `constructor` los deja listos y `this` es "el objeto que se está usando".

```js
class Cuenta {
  constructor(titular, saldo) {
    this.titular = titular;
    this.saldo = saldo;
  }

  depositar(monto) {
    this.saldo += monto;
  }
}

const c = new Cuenta("Ana", 1000);
c.depositar(500);
console.log(c.saldo); // 1500
```

En la lección de ES6 viste que `class` es *azúcar sintáctica* sobre los prototipos: por debajo sigue siendo el mismo mecanismo de JavaScript de siempre, solo con una sintaxis más clara.

### Getters y setters (también visto en ES6)

Un **getter** se lee como una propiedad pero ejecuta código; un **setter** se asigna como una propiedad pero puede **validar** antes de guardar:

```js
class Persona {
  constructor(nombre) {
    this.nombre = nombre; // ← esto llama al SETTER, no guarda directamente
  }

  get nombre() {
    return this._nombre;
  }

  set nombre(valor) {
    if (typeof valor !== "string" || valor.trim() === "") {
      throw new Error("El nombre es obligatorio");
    }
    this._nombre = valor.trim();
  }
}

const p = new Persona("  Luis ");
console.log(p.nombre);   // "Luis"  (se ve como propiedad, pero es un getter)
p.nombre = "";           // ¡lanza Error!
```

⚠️ **Detalle importante:** en el constructor, `this.nombre = nombre` pasa por el setter y por eso **valida**. Si escribieras directamente el campo (`this._nombre = nombre`) te saltarías la validación. En `Item` vas a aprovechar esto para validar el título en un solo lugar.

---

## 2. Encapsulación (NUEVO: campos privados `#`)

### El problema

```js
const c = new Cuenta("Ana", 1000);
c.saldo = -999999;   // ¡nadie lo impide!
```

Cualquiera puede romper las reglas del objeto desde afuera. **Encapsular** es esconder los datos y obligar a que cambien solo por métodos que protegen esas reglas.

### Solución 1: la convención `_`

Es lo que usamos arriba (`_nombre`). Es solo un **acuerdo entre programadores**: JavaScript no lo impide. `p._nombre = ""` funciona sin problema. **No protege nada.**

### Solución 2: campos privados con `#`

Desde ES2022, JavaScript tiene privacidad **real**:

```js
class Cuenta {
  #saldo = 0;                  // 1. se DECLARA arriba de la clase

  constructor(saldo) {
    this.#saldo = saldo;       // 2. se usa siempre con #
  }

  get saldo() {                // solo lectura: getter SIN setter
    return this.#saldo;
  }

  depositar(monto) {
    if (monto <= 0) throw new Error("El monto debe ser positivo");
    this.#saldo += monto;
  }
}

const c = new Cuenta(1000);
console.log(c.saldo);          // 1000  (el getter funciona)
c.saldo = 5;                   // no hay setter: el valor NO cambia (se ignora, o lanza TypeError en modo estricto)
console.log(c.saldo);          // 1000
// console.log(c.#saldo);      // ❌ SyntaxError: Private field '#saldo' must be declared in an enclosing class
```

Reglas del `#`:

| Regla | Detalle |
| --- | --- |
| Se declara arriba | `#saldo;` dentro de la clase, antes del constructor. Si lo usas sin declararlo: `SyntaxError` |
| Solo existe dentro de la clase | Fuera de ella, `objeto.#saldo` es un error de sintaxis |
| No aparece en ningún lado | Ni en `Object.keys(c)` (da `[]`), ni en `JSON.stringify(c)` (da `{}`), ni en `console.log(c)` (muestra `Cuenta {}`) |
| Cada instancia tiene los suyos | Cada objeto tiene su propio `#saldo` |
| **La hija no los ve** | Una subclase tampoco puede leer el `#` de su padre (lo verás en la Lectura 2) |

### Solo lectura y "pide, no preguntes"

- **Solo lectura:** un getter **sin** setter. En `Item`, `id` y `disponible` no deben poder cambiarse desde afuera.
- **El estado cambia con métodos que protegen las reglas.** Observa que `depositar()` rechaza montos inválidos. De igual forma, `Item` no debe tener `set disponible(...)`: el estado solo cambia con `prestar()` y `devolver()`, que además impiden prestar algo ya prestado. Así es imposible dejar el objeto en un estado inconsistente.

---

## 3. `toJSON()`: qué se ve cuando el objeto se convierte a JSON

Como los campos privados no aparecen en `JSON.stringify`, un objeto con solo campos privados se serializa como `{}`:

```js
JSON.stringify(new Cuenta(1000));   // "{}"
```

Para decidir qué se publica, la clase define `toJSON()`. `JSON.stringify` (y por tanto `res.json(...)` de Express) lo llama automáticamente:

```js
class Cuenta {
  #saldo = 0;
  constructor(saldo) { this.#saldo = saldo; }

  toJSON() {
    return { saldo: this.#saldo };   // tú eliges qué se muestra
  }
}

JSON.stringify(new Cuenta(1000));    // '{"saldo":1000}'
```

Esto también sirve para **no exponer** datos delicados (mira cómo `Usuario.toJSON()` omite la contraseña).

---

## 4. Abstracción y clases abstractas (NUEVO)

**Abstracción** es quedarte con lo esencial: definir *qué* hace algo sin decir todavía *cómo*. Una **clase abstracta** representa una idea general que **no tiene sentido como objeto concreto**: nadie dibuja una "figura a secas", dibuja un círculo o un rectángulo.

JavaScript **no tiene** la palabra `abstract`, así que se simula con dos herramientas:

1. **`new.target`**, para impedir `new Figura()`.
2. **Métodos que lanzan un error**, para obligar a las hijas a implementarlos.

```js
class Figura {
  constructor() {
    // new.target = la clase con la que se hizo `new`
    if (new.target === Figura) {
      throw new TypeError("Figura es abstracta: usa una subclase");
    }
  }

  area() {                                   // método ABSTRACTO
    throw new Error("La subclase debe implementar area()");
  }
}

class Circulo extends Figura {
  constructor(radio) {
    super();                                 // aquí new.target ya es Circulo
    this.radio = radio;
  }
  area() { return Math.PI * this.radio ** 2; }
}

new Figura();        // ❌ TypeError: Figura es abstracta
new Circulo(2);      // ✅ funciona
```

¿Por qué funciona? Cuando haces `new Circulo(2)`, JavaScript ejecuta el constructor de `Figura` a través de `super()`, pero `new.target` sigue siendo **`Circulo`** (la clase con la que empezó todo). Solo con `new Figura()` directo vale `Figura`.

Los getters también pueden ser abstractos: `get tipo() { throw new Error("..."); }`.

**¿Para qué sirve?** Garantiza que toda hija tendrá `area()`. Si olvidas implementarlo, el error es claro y temprano en lugar de un misterioso `undefined`.

---

## 5. Errores propios con `extends Error`

`Item` lanza errores como `ValidationError` y `ConflictError`. Ya están hechos en `errors/HttpError.js` (léelo): son clases que **heredan** de `Error` y agregan un código HTTP.

```js
throw new ValidationError("El título es obligatorio");
```

Se pueden reconocer con `instanceof`, y así el `errorHandler` sabe qué código responder (400, 404, 409...).

---

## ✅ Para comprobar que entendiste

1. ¿Qué diferencia real hay entre `_saldo` y `#saldo`?
2. ¿Cómo haces que un atributo sea de solo lectura?
3. En un constructor, ¿qué diferencia hay entre `this.nombre = x` y `this.#nombre = x` si `nombre` tiene setter con validación?
4. Si `new Circulo(2)` ejecuta el constructor de `Figura`, ¿por qué no falla el `new.target === Figura`?

<details>
<summary>Ver respuestas</summary>

1. `_saldo` es solo una convención y cualquiera puede leerlo o cambiarlo. `#saldo` es privacidad real: fuera de la clase es un `SyntaxError`.
2. Defines el getter y **no** defines setter. Las asignaciones desde afuera no cambian el valor.
3. `this.nombre = x` pasa por el **setter** (y valida); `this.#nombre = x` guarda directo y **se salta** la validación.
4. Porque `new.target` es la clase con la que se hizo `new` (`Circulo`), aunque se esté ejecutando el constructor del padre.
</details>

### Errores típicos de este paso

| Mensaje | Causa |
| --- | --- |
| `Private field '#x' must be declared in an enclosing class` | Usaste `#x` sin declararlo arriba en la clase |
| `item.titulo` da `undefined` | Falta el getter, o lo guardaste con otro nombre |
| `JSON.stringify(item)` da `{}` | Falta `toJSON()` |
| La prueba "Object.keys → []" falla | Guardaste datos con `this.titulo = ...` en lugar de usar un campo `#` |
