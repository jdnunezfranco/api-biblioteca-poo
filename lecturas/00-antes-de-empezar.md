# Lectura 0 — Antes de empezar: el mapa del proyecto

⏱ 20 minutos · Léela antes del Paso 0.

Esta lectura te da la **vista general**: qué de lo que ya viste en el curso vas a usar, qué es nuevo, cómo viaja una petición por el proyecto y cómo leer las pruebas automáticas.

---

## 1. Lo que ya viste y lo que es nuevo

Según el temario del curso, ya trabajaste estos temas. Cada lectura los **repasa brevemente** y los conecta con el proyecto:

| Tema | Lección del curso | Dónde lo usas aquí |
| --- | --- | --- |
| `this` según cómo se llama una función | JavaScript Avanzado I | Pasos 4 y 5 |
| Closures, `bind`, `call`, `apply` | JavaScript Avanzado II | Paso 4 (`this`) y Paso 5 (`requireRole` es un closure) |
| `class`, `constructor`, `extends`, `super`, `static`, `get`/`set` | ES6 | Pasos 1, 2 y 3 |
| Funciones flecha (no tienen su propio `this`) | ES6 | Pasos 4 y 5 |
| Destructuring, template strings, `Map`, spread/rest | ES6 | Todo el proyecto |
| Rutas, `req`/`res`, `express.Router()`, `express.json()`, middleware con `next` | Express | Pasos 4 y 5 |
| Autenticación vs. autorización, tokens, JWT, Passport | Authentication | Paso 5 |
| Pruebas con `describe`/`it`, pirámide de tests, TDD | Testing | Todo el proyecto |

**Lo nuevo** (no estaba en esas lecciones; **se explica desde cero en las lecturas**):

- Campos privados con `#` (Lectura 1)
- `new.target` y clases abstractas (Lectura 1)
- Polimorfismo y método plantilla (Lecturas 2 y 3)
- Inyección de dependencias y composición (Lectura 4)
- Funciones flecha como campos de clase (Lectura 4)
- Errores con `throw` y middleware de errores (Lectura 4)
- Fábrica de middlewares y códigos 401 vs. 403 (Lectura 5)
- Pequeños operadores: `??`, spread de objetos `{ ...obj }`, `Object.hasOwn` (donde aparecen)

No te asustes por la lista: cada concepto nuevo viene con un ejemplo corto y una autoevaluación.

---

## 2. Cómo viaja una petición por el proyecto

```
Cliente (Thunder Client o Postman)
   │   POST /api/items   +   Authorization: Bearer abc123...
   ▼
app.js ─ express.json() ──► convierte el cuerpo JSON en req.body
   ▼
routes/items.js
   ├─ authenticate ───────► ¿token válido?               no → 401
   ├─ requireRole("admin") ► ¿tiene el rol?               no → 403
   ▼
ItemController.crear
   ▼
ItemRepository.create(req.body)
   ├─ validar(datos) ─────► ¿es un objeto con un tipo conocido?    no → 400
   └─ construir(id, datos) ► new Libro(...)  ─► el modelo valida sus campos   no → 400
   ▼
res.status(201).json(item)   ← JSON.stringify llama a item.toJSON()

Si en cualquier punto se lanza un error ──► errorHandler ──► { "error": "..." } con su código
```

Cada clase tiene **una sola responsabilidad**:

| Capa | Responsabilidad | NO debe hacer |
| --- | --- | --- |
| **Ruta** | Decir qué URL lleva a qué método y quién puede entrar | Lógica de negocio |
| **Middleware** | Revisar algo *antes* del controller (¿quién eres? ¿puedes?) | Guardar datos |
| **Controller** | Traducir HTTP ⇄ objetos (leer `req`, llamar, responder con `res`) | Reglas de validación del dato |
| **Repositorio** | Guardar, buscar, actualizar, borrar | Saber de HTTP |
| **Modelo** (`Item`, `Libro`...) | Los datos y las reglas de un ítem | Saber de HTTP ni de dónde se guarda |

Tener cada cosa en su lugar es lo que hace que luego puedas **cambiar una pieza sin romper las otras**.

---

## 3. Cómo leer las pruebas

En el curso usaste **Jest**. Este proyecto usa el ejecutor de pruebas que **ya trae Node** (`node:test`), así que no hay que instalar nada. La estructura es la misma que ya conoces:

| En Jest | En este proyecto (`node:test` + `assert`) |
| --- | --- |
| `describe("grupo", () => {...})` | `describe("grupo", () => {...})` (igual) |
| `it("hace algo", () => {...})` | `test("hace algo", () => {...})` |
| `expect(a).toBe(b)` | `assert.equal(a, b)` |
| `expect(a).toEqual(b)` | `assert.deepEqual(a, b)` |
| `expect(() => f()).toThrow(Clase)` | `assert.throws(() => f(), Clase)` |
| `beforeAll` / `afterAll` | `before` / `after` |

> 💡 En `assert.throws` siempre envuelve la llamada en una función flecha: `assert.throws(() => new Item(...), TypeError)`. Si llamas a `new Item(...)` directamente, el error salta *antes* de que `assert` pueda atraparlo.

### El ciclo de trabajo es TDD

En la lección de Testing viste TDD: **escribir el test → verlo fallar → hacer lo mínimo para que pase → refactorizar**. Aquí los tests ya están escritos. Tu ciclo es:

1. Ejecuta `npm run test:1`. Verás pruebas en rojo (✖).
2. Lee el **nombre** de la primera prueba que falla: te dice qué comportamiento falta.
3. Escribe el código mínimo para esa prueba y vuelve a ejecutar.
4. Repite hasta que todo esté en verde (✔).

Un fallo se ve así:

```
✖ Item es abstracta: new Item() lanza TypeError (usa new.target)
  AssertionError: Missing expected exception (TypeError).
```

Se lee: *"se esperaba que `new Item()` lanzara un `TypeError` y no lanzó nada"*. Para ver la salida más legible: `npm test -- --test-reporter=spec`.

---

## 4. Glosario rápido

| Término | Significa |
| --- | --- |
| **Clase** | Plano o molde que describe cómo son y qué hacen ciertos objetos |
| **Objeto / instancia** | Algo concreto creado con `new` a partir de una clase |
| **Atributo (campo)** | Dato que guarda un objeto (`titulo`, `autor`) |
| **Método** | Función que pertenece a un objeto o clase (`prestar()`) |
| **Constructor** | Método especial que se ejecuta con `new` y deja el objeto listo |
| **Encapsulación** | Esconder los datos y permitir cambiarlos solo por métodos que protegen las reglas |
| **Abstracción** | Mostrar solo lo esencial; definir "qué" se hace sin decir todavía "cómo" |
| **Clase abstracta** | Clase que existe para ser heredada, nunca instanciada directamente |
| **Herencia** | Una clase hija reutiliza lo de su clase padre (`extends`) |
| **Sobrescribir (override)** | La hija redefine un método del padre con su propio comportamiento |
| **Polimorfismo** | El mismo mensaje (`calcularMulta()`) produce resultados distintos según el objeto |
| **Composición** | Un objeto *usa* a otro en lugar de *ser* otro |
| **Inyección de dependencias** | Un objeto recibe (por el constructor) lo que necesita, en lugar de crearlo por dentro |
| **Middleware** | Función `(req, res, next)` que se ejecuta entre la petición y la respuesta |

---

## ✅ Para comprobar que entendiste

1. ¿Qué capa decide si un usuario puede crear un libro? ¿Y cuál decide que un libro necesita un autor?
2. ¿Por qué `Item` no debería saber nada de Express ni del `Map` donde se guardan los ítems?
3. En un test que falla con `Missing expected exception`, ¿qué significa?

<details>
<summary>Ver respuestas</summary>

1. El **middleware** (`requireRole`) decide quién puede; el **modelo** (`Libro`) decide que el autor es obligatorio.
2. Porque cada capa tiene una sola responsabilidad: si `Item` conociera HTTP o el `Map`, cambiar la base de datos o el framework obligaría a modificar los modelos.
3. Que la prueba esperaba un error y tu código terminó sin lanzar ninguno.
</details>
