# Lectura 4 — Controller, router, composición y el problema de `this`

⏱ 30 minutos · Léela antes del **Paso 4** (`ItemController` y rutas).

---

## 1. ¿Qué hace un controller? (repaso de Express)

En la lección de Express viste que un manejador recibe `req` y `res`. Un **controller** es una clase que agrupa esos manejadores. Su trabajo es **traducir**:

```
HTTP  ──►  lee req.params / req.body  ──►  llama al repositorio  ──►  res.json(...)
```

No contiene reglas de negocio (esas viven en los modelos) ni sabe cómo se guardan los datos (eso es del repositorio).

Datos que ya conoces de Express y que usarás:

| Dato | De dónde sale |
| --- | --- |
| `:id` en la ruta | `req.params.id` (siempre **texto**) |
| Cuerpo JSON | `req.body` (gracias a `express.json()`) |
| Responder JSON | `res.json(obj)`; con código: `res.status(201).json(obj)` |

> ℹ️ En Express 5, si la petición **no trae cuerpo**, `req.body` es `undefined` (no `{}`). Por eso `ItemRepository.validar()` debe poder recibir `undefined` y responder con un error 400 en vez de romperse.

---

## 2. Composición vs. herencia (NUEVO)

Dos formas de relacionar clases:

| Relación | Pregunta | Ejemplo | Mecanismo |
| --- | --- | --- | --- |
| **Herencia** | ¿Es un…? | `Libro` **es un** `Item` | `extends` |
| **Composición** | ¿Tiene / usa un…? | `ItemController` **usa un** repositorio | recibirlo como atributo |

`ItemController` **no es** un repositorio, así que no debe heredar de él: lo **usa**. Heredar solo "para reutilizar código" crea clases enredadas.

### Inyección de dependencias

En vez de que el controller cree su repositorio por dentro, **lo recibe por el constructor**:

```js
// ❌ Acoplado: no puedes cambiar ni probar el repositorio
class PedidoController {
  constructor() { this.notificador = new NotificadorEmail(); }
}

// ✅ Inyectado: quien crea el controller decide qué le entrega
class PedidoController {
  #notificador;
  constructor({ notificador }) { this.#notificador = notificador; }
}

new PedidoController({ notificador: new NotificadorEmail() });   // en producción
new PedidoController({ notificador: { enviar() {} } });          // en pruebas: uno falso
```

Ventajas: puedes **cambiar** una pieza sin tocar la otra (memoria → base de datos) y puedes **probar** una clase aislada con piezas falsas. De hecho, las pruebas del Paso 4 reemplazan el middleware real por uno que "deja pasar todo" para que no dependan del Paso 5.

Todos los `new` del proyecto están juntos en **`app.js`** (míralo): es el único lugar que conoce todas las piezas y las conecta.

---

## 3. El problema de `this` (repaso de JavaScript Avanzado I y II)

En JS Avanzado I viste que el valor de `this` depende de **cómo se llama** la función, no de dónde se escribió. Cuando Express recibe `controller.listar`, recibe **la función suelta**, sin el objeto. Al ejecutarla, `this` no es el controller:

```js
class Saludador {
  #nombre = "Ana";
  saludar() { return "Hola " + this.#nombre; }
}

const s = new Saludador();
s.saludar();                 // "Hola Ana"  ← llamada como método: this = s

const { saludar } = s;       // o: app.get("/", s.saludar)
saludar();                   // ❌ TypeError: Cannot read properties of undefined (reading '#nombre')
```

(Dentro de una clase el código está en modo estricto, por eso `this` es `undefined` y no el objeto global.)

### Tres soluciones

```js
class Saludador {
  #nombre = "Ana";
  constructor() {
    // 1) bind (visto en JS Avanzado II): fija el this para siempre
    this.saludar = this.saludar.bind(this);
  }
  saludar() { return "Hola " + this.#nombre; }

  // 2) función flecha como campo de clase (NUEVO): la flecha usa el this de donde se CREÓ
  despedir = () => "Chao " + this.#nombre;
}
```

La tercera, la del antiguo patrón `var that = this` (visto en JS Avanzado I), ya casi no se usa.

**Función flecha como campo de clase:** en ES6 viste que una flecha **no tiene su propio `this`**, usa el de su alrededor. Como el campo se crea al hacer `new`, ese `this` es **la instancia**. Por eso en este proyecto los métodos del controller y del middleware son así:

```js
listar = (req, res) => {
  res.json(this.#repositorio.getAll());     // this siempre es el controller
};
```

Compromiso (honestidad técnica): cada instancia crea su propia copia de la función en lugar de compartirla en el prototipo, y no puedes llamar a `super.listar()` desde una hija. Para controladores y middlewares, que se crean una sola vez, es un precio aceptable.

> Las pruebas del Paso 5 **extraen** `authenticate` y `requireRole` del objeto (`const { authenticate } = middleware`) para comprobar que no dependen de cómo se las llame.

---

## 4. Manejo de errores SIN `try/catch` (NUEVO)

En la lección de Express viste el parámetro `next`, pero no cómo se manejan los errores. Funciona así:

1. Cualquier código lanza un error: `throw new NotFoundError("No existe")`.
2. Express **atrapa** los errores lanzados dentro de un manejador y los pasa (equivale a `next(error)`).
3. Salta hasta un **middleware de errores**, que se reconoce por tener **4 parámetros**: `(error, req, res, next)`.
4. Ese middleware responde con el código adecuado.

Ya está hecho en `middleware/errorHandler.js` (léelo, son pocas líneas): si el error es un `HttpError`, usa su `status` (400, 404, 409...); si es otra cosa, responde 500.

Por eso tu controller queda **limpio**:

```js
obtener = (req, res) => {
  res.json(this.#repositorio.getById(req.params.id));   // si no existe, getById lanza NotFoundError
};
```

Sin `try/catch` en cada método, el código no se repite 7 veces y no puedes olvidarte de responder en un caso de error.

### Códigos de estado que usarás

| Código | Significa | Quién lo origina |
| --- | --- | --- |
| 200 | OK | `res.json(...)` por defecto |
| **201** | Creado | tú, con `res.status(201)` en `crear` |
| 400 | Datos inválidos | `ValidationError` del repositorio o del modelo |
| 404 | No existe | `NotFoundError` del repositorio |
| 409 | Conflicto de estado (ya prestado) | `ConflictError` del modelo |

---

## 5. El router como fábrica

Viste `express.Router()` para agrupar rutas en módulos. Aquí el router se construye con una **función** que recibe sus dependencias:

```js
function createItemRouter({ itemController, authMiddleware }) {
  const router = express.Router();
  router.get("/", itemController.listar);
  return router;
}
```

`routes/index.js` lo monta con `router.use("/items", createItemRouter(...))`, y por eso la ruta `GET /` del router responde en `GET /api/items`.

Dos detalles:

- **Pasas la función, no la llamas:** `router.get("/", itemController.listar)` ✅ — `router.get("/", itemController.listar())` ❌ (ejecutaría `listar` al registrar la ruta).
- **El orden importa.** Express evalúa en el orden en que registras. Un `router.use(algo)` solo afecta a lo que se registra **después** de él. Esto será crucial en el Paso 5.

---

## 6. Probar con Thunder Client o Postman

Para `POST` y `PUT`:

1. Método y URL: `POST http://localhost:3000/api/items`
2. Pestaña **Body** → **JSON** (así se envía `Content-Type: application/json`; sin esto `req.body` llega vacío).
3. Pega el JSON (con comillas dobles; sin comas finales).

---

## ✅ Para comprobar que entendiste

1. ¿Por qué `ItemController` usa composición y no herencia con el repositorio?
2. ¿Qué ventaja tiene recibir el repositorio por el constructor?
3. Explica por qué falla `app.get("/", controller.listar)` si `listar` es un método normal, y dos formas de arreglarlo.
4. ¿Qué pasa cuando `getById` lanza `NotFoundError` dentro de `obtener` y no hay `try/catch`?
5. ¿Qué código HTTP debe responder `crear` cuando todo sale bien?

<details>
<summary>Ver respuestas</summary>

1. Porque un controller *usa* un repositorio, no *es* uno ("tiene un", no "es un").
2. Puedes cambiar la implementación sin tocar el controller y puedes probarlo con piezas falsas.
3. Express llama a la función suelta, sin el objeto, y `this` es `undefined`. Se arregla con `bind(this)` en el constructor o con una función flecha como campo de clase.
4. Express atrapa el error y lo envía al `errorHandler`, que responde 404 con `{ "error": "..." }`.
5. **201** (Created).
</details>

### Errores típicos de este paso

| Mensaje / síntoma | Causa |
| --- | --- |
| `Cannot read properties of undefined (reading '#repositorio')` | Método normal en lugar de función flecha |
| `TypeError: argument handler must be a function` al arrancar | Escribiste mal el nombre del método en la ruta (`itemController.obtner`) o ese método aún no existe |
| Siempre responde 400 al crear | No marcaste el Body como JSON, o falta `tipo` |
| La petición queda cargando | El manejador no respondió (`res.json(...)` faltante) |
