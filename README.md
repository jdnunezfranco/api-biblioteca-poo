# API Biblioteca — Recuperación de Programación Orientada a Objetos I

Este proyecto está **a medio construir**. Tu trabajo es completarlo siguiendo esta guía paso a paso y demostrar que dominas los conceptos de la Programación Orientada a Objetos (POO) aplicados a una API real con **Node.js + Express**.

- **Modalidad:** individual.
- **Fecha límite de entrega:** sábado 19 de diciembre de 2026.
- **Qué entregas:** el enlace de tu repositorio de GitHub (con commits por paso) y el archivo `SUSTENTACION.md` completo.
- **Material de estudio:** la carpeta [`lecturas/`](lecturas/) trae una lectura corta para cada paso. Repasa lo que viste en clase y explica desde cero lo nuevo. **No necesitas ir a ninguna otra página**: todo lo que hace falta está en el proyecto.

---

## 1. ¿De qué trata el proyecto?

Una API REST para administrar el catálogo de una biblioteca. Hay dos tipos de ítems, **libros** y **revistas**, que comparten datos y comportamiento pero se comportan distinto al calcular la multa por retraso. La API tiene usuarios con **sesión (token)** y **roles**: los lectores solo consultan y prestan; los administradores además crean, editan y eliminan.

Ya te entregamos funcionando: el servidor, el login, el manejo de errores y varias clases de ejemplo. **Tú construyes** los modelos, el repositorio, el controller, las rutas y el **middleware** que protege la API.

## 2. Qué conceptos de POO vas a demostrar

| Concepto | Dónde lo demuestras | Paso |
| --- | --- | --- |
| **Clase abstracta** | `Item` no se puede instanciar; obliga a sus hijas a implementar `tipo` y `calcularMulta()` | 1 |
| **Encapsulación** | Campos privados `#`, getters/setters con validación, estado que solo cambia con métodos | 1 y 2 |
| **Herencia** | `Libro` y `Revista` extienden `Item`; `ItemRepository` extiende `MemoryRepository` | 2 y 3 |
| **Polimorfismo** | `calcularMulta()` distinto en cada hija; `construir()` crea la clase correcta según el `tipo` | 2 y 3 |
| **Composición / inyección de dependencias** | El controller recibe el repositorio; el middleware recibe el servicio de autenticación | 4 y 5 |
| **`this` y funciones flecha como campos de clase** | Controller y middleware | 4 y 5 |

## 3. Requisitos

- Node.js 18 o superior y npm.
- Git y una cuenta de GitHub.
- Visual Studio Code con la extensión **Thunder Client** (o Postman, el que prefieras) para probar la API.

## 4. Mapa del proyecto

```
├── index.js                      ✅ listo  · arranca el servidor
├── app.js                        ✅ listo  · crea los objetos y los conecta
├── errors/HttpError.js           ✅ listo  · ejemplo de HERENCIA (jerarquía de errores)
├── models/
│   ├── Usuario.js                ✅ listo  · ejemplo de ENCAPSULACIÓN
│   ├── Item.js                   🛠️ PASO 1
│   ├── Libro.js                  🛠️ PASO 2
│   └── Revista.js                🛠️ PASO 2
├── controller/
│   ├── MemoryRepository.js       ✅ listo  · ejemplo de clase ABSTRACTA y método plantilla
│   ├── AuthController.js         ✅ listo  · MODELO para tu controller
│   ├── ItemRepository.js         🛠️ PASO 3
│   └── ItemController.js         🛠️ PASO 4
├── routes/
│   ├── index.js, auth.js         ✅ listo
│   └── items.js                  🛠️ PASO 4 y 5
├── middleware/
│   ├── errorHandler.js           ✅ listo
│   └── AuthMiddleware.js         🛠️ PASO 5
├── services/AuthService.js       ✅ listo  · lo usa tu middleware
├── lecturas/                     📖 una lectura por paso (00 a 05)
├── test/                         ✅ pruebas automáticas (una por paso)
└── SUSTENTACION.md               🛠️ PASO 7
```

Cada archivo con 🛠️ tiene comentarios `TODO` numerados que te dicen qué hacer. **Búscalos con Ctrl+Shift+F → `TODO`.**

## 5. Cómo trabajar (importante)

1. Avanza **en orden**. Cada paso se apoya en el anterior.
2. **Antes de cada paso, lee su lectura** (📖, entre 20 y 30 minutos). Ahí está la teoría que necesitas, con ejemplos y una autoevaluación al final.
3. Lee el código de los archivos ✅ **antes** de escribir el tuyo: están hechos para que imites su estilo.
4. Al terminar cada paso, corre su prueba (`npm run test:N`). Cuando esté en verde, haz un **commit** con un mensaje como `paso 1: clase Item`.
5. Más adelante tendrás que **explicar tu código con tus palabras**, así que escríbelo entendiendo cada línea. Un código que pasa las pruebas pero que no sabes explicar **no cuenta**.

### Plan sugerido

| Día | Pasos | Tiempo estimado (lectura incluida) |
| --- | --- | --- |
| Hoy | 0, 1, 2 y 3 | 4 a 5 horas |
| Mañana | 4, 5, 6 y 7 | 4 a 5 horas |

---

## Paso 0 — Preparar el entorno (15 min)

> 📖 **Antes de empezar, lee [`lecturas/00-antes-de-empezar.md`](lecturas/00-antes-de-empezar.md)** (20 min): el mapa del proyecto, cómo viaja una petición, cómo leer las pruebas y un glosario.

```bash
git clone <el repositorio que te entregó el docente>
cd <carpeta del proyecto>
npm install
npm start
```

Abre <http://localhost:3000/api/health>. Debe responder `{"status":"ok"}`. Detén el servidor con `Ctrl+C`.

Ahora corre `npm test`. **Casi todo fallará: es normal**, esa es tu lista de pendientes. Tu meta es ponerlo todo en verde.

Para ver los resultados más legibles puedes usar: `npm test -- --test-reporter=spec`

**Antes de seguir, lee estos archivos** (10 min): `errors/HttpError.js`, `models/Usuario.js`, `controller/MemoryRepository.js` y `controller/AuthController.js`.

Usuarios de prueba que ya existen:

| Usuario | Contraseña | Rol |
| --- | --- | --- |
| `admin` | `admin123` | admin |
| `lector` | `lector123` | lector |

---

## Paso 1 — La clase abstracta `Item` (abstracción y encapsulación)

> 📖 **Lee primero [`lecturas/01-clases-abstraccion-encapsulacion.md`](lecturas/01-clases-abstraccion-encapsulacion.md)** (25 min): clases, getters/setters, campos privados `#`, `new.target`, clases abstractas y `toJSON()`.

📄 `models/Item.js` · ✅ verifica con `npm run test:1`

`Item` representa lo que tienen en común todos los elementos del catálogo. Es **abstracta**: nunca existirá un "ítem a secas", solo libros y revistas.

**Qué debe tener:**

| Miembro | Descripción |
| --- | --- |
| `#id`, `#titulo`, `#disponible` | Campos **privados** |
| `get id`, `get disponible` | Solo lectura (**sin setter**) |
| `get titulo` / `set titulo` | El setter exige un string no vacío (si no, `ValidationError`) y lo guarda con `trim()` |
| `constructor` | Impide `new Item()` y reutiliza el setter para validar el título |
| `prestar()` / `devolver()` | Cambian el estado. Si el estado ya es el pedido, lanzan `ConflictError` |
| `get tipo`, `calcularMulta(dias)` | **Abstractos:** en `Item` solo lanzan un `Error` |
| `toJSON()` | Devuelve `{ id, titulo, disponible, tipo }` |

<details>
<summary>💡 Mini-ejemplo de la sintaxis (con otro tema, para que lo adaptes)</summary>

```js
class Animal {
  #nombre; // campo privado: solo se ve dentro de la clase

  constructor({ nombre }) {
    if (new.target === Animal) {
      // new.target es la clase con la que se hizo `new`
      throw new TypeError("Animal es abstracta");
    }
    this.nombre = nombre; // pasa por el setter
  }

  get nombre() { return this.#nombre; }
  set nombre(valor) {
    if (typeof valor !== "string" || valor.trim() === "") {
      throw new ValidationError("El nombre es obligatorio");
    }
    this.#nombre = valor.trim();
  }

  hacerSonido() { throw new Error("La subclase debe implementarlo"); } // abstracto

  toJSON() { return { nombre: this.#nombre }; }
}
```

Si no escribes `toJSON()`, `JSON.stringify(objeto)` devuelve `{}`, porque los campos privados no se serializan solos.
</details>

**Cuando termines:** `npm run test:1` en verde → `git commit -m "paso 1: clase Item"`.

---

## Paso 2 — `Libro` y `Revista` (herencia y polimorfismo)

> 📖 **Lee primero [`lecturas/02-herencia-polimorfismo.md`](lecturas/02-herencia-polimorfismo.md)** (25 min): `extends`, `super`, sobrescribir métodos, spread de objetos, campos `static` y polimorfismo.

📄 `models/Libro.js`, `models/Revista.js` · ✅ `npm run test:2`

| | `Libro` | `Revista` |
| --- | --- | --- |
| Atributo propio (privado) | `autor`: string no vacío | `numeroEdicion`: **entero** ≥ 1 |
| `tipo` | `"libro"` | `"revista"` |
| Multa por día de retraso | **$1000** | **$500** |
| Atributo estático | `MULTA_POR_DIA = 1000` | `MULTA_POR_DIA = 500` |

Reglas comunes:

- Cada una usa `extends Item` y `super({ id, titulo, disponible })` en su constructor.
- `calcularMulta(dias)` devuelve `dias * MULTA_POR_DIA`; si `dias` es 0 o negativo, devuelve `0`.
- `toJSON()` reutiliza el del padre con `super.toJSON()` y agrega su campo propio. **No copies y pegues** los campos del padre.

<details>
<summary>💡 Mini-ejemplo de herencia</summary>

```js
class Perro extends Animal {
  #raza;

  constructor({ nombre, raza }) {
    super({ nombre });  // OBLIGATORIO antes de usar `this`
    this.#raza = raza;
  }

  hacerSonido() { return "Guau"; }   // sobrescribe el del padre

  toJSON() { return { ...super.toJSON(), raza: this.#raza }; }
}
```
</details>

**Pregunta para pensar (la harás en la sustentación):** si tienes un arreglo con libros y revistas mezclados, ¿cómo sumas todas las multas **sin** escribir un `if (tipo === "libro")`?

`npm run test:2` en verde → `git commit -m "paso 2: Libro y Revista"`.

---

## Paso 3 — `ItemRepository` (herencia de clase abstracta)

> 📖 **Lee primero [`lecturas/03-repositorio-metodo-plantilla.md`](lecturas/03-repositorio-metodo-plantilla.md)** (20 min): repositorio, `Map`, método plantilla, validación en capas y la trampa de `in` vs. `Object.hasOwn`.

📄 `controller/ItemRepository.js` · ✅ `npm run test:3`

`MemoryRepository` (ya hecha) sabe guardar, buscar, actualizar y borrar, pero **no sabe qué guarda**. Tú la completas con dos métodos que `create()` y `update()` llaman por dentro (patrón *método plantilla*):

| Método | Qué debe hacer |
| --- | --- |
| `validar(datos)` | Lanza `ValidationError` si `datos` no es un objeto, o si `datos.tipo` no es `"libro"` ni `"revista"` |
| `construir(id, datos)` | Devuelve `new Libro(...)` o `new Revista(...)` según `datos.tipo` |

Observa que `ItemRepository` **no puede** tocar el `Map` de la clase padre porque es privado (`#registros`). Eso es encapsulación: te obliga a usar la interfaz pública.

`npm run test:3` en verde → `git commit -m "paso 3: ItemRepository"`.

---

## Paso 4 — `ItemController` y las rutas (composición)

> 📖 **Lee primero [`lecturas/04-controller-router-composicion.md`](lecturas/04-controller-router-composicion.md)** (30 min): controller, composición vs. herencia, inyección de dependencias, el problema de `this`, errores sin `try/catch` y códigos de estado.

📄 `controller/ItemController.js`, `routes/items.js` · ✅ `npm run test:4`

Completa el controller imitando a `AuthController` y registra las rutas. Ya tienes `listar` y `GET /` como ejemplo.

| Método HTTP | Ruta (`/api/items…`) | Método del controller | Respuesta correcta | Errores posibles |
| --- | --- | --- | --- | --- |
| GET | `/` | `listar` ✅ | 200 + arreglo | |
| GET | `/:id` | `obtener` | 200 + ítem | 404 |
| POST | `/` | `crear` | **201** + ítem creado | 400 |
| PUT | `/:id` | `actualizar` | 200 + ítem | 400, 404 |
| DELETE | `/:id` | `eliminar` | 200 + `{ message, item }` | 404 |
| POST | `/:id/prestar` | `prestar` | 200 + ítem | 404, 409 |
| POST | `/:id/devolver` | `devolver` | 200 + ítem | 404, 409 |

Reglas:

- **No uses `try/catch`.** Si algo lanza un error, Express lo envía al `errorHandler`, que ya sabe responder con el código correcto.
- Los métodos del controller van como **funciones flecha** (`listar = (req, res) => {...}`). Si los escribes como métodos normales y se los pasas a Express, `this` será `undefined` y fallará al leer `this.#repositorio`.
- En `prestar` y `devolver` el controller **no cambia el estado**: le pide al objeto que lo haga (`item.prestar()`).
- El controller **no menciona** `Libro` ni `Revista`: solo habla con el repositorio.

**Prueba manual con Thunder Client** (con `npm start` corriendo; las rutas aún no están protegidas):

1. `POST http://localhost:3000/api/items` · Body JSON:
   ```json
   { "tipo": "libro", "titulo": "Clean Code", "autor": "Robert C. Martin" }
   ```
2. `GET http://localhost:3000/api/items` → debe aparecer el libro.
3. Intenta crear uno sin título → debe dar `400` con un mensaje claro.

`npm run test:4` en verde → `git commit -m "paso 4: controller y rutas"`.

---

## Paso 5 — `AuthMiddleware` (la protección de la API)

> 📖 **Lee primero [`lecturas/05-middleware-autenticacion.md`](lecturas/05-middleware-autenticacion.md)** (30 min): middleware y `next`, 401 vs. 403, tokens y Bearer, `??`, fábricas de middleware con closures y el orden de la cadena.

📄 `middleware/AuthMiddleware.js`, `routes/items.js` · ✅ `npm run test:5`

Un **middleware** es una función `(req, res, next)` que se ejecuta *antes* del controller. Si todo está bien llama a `next()` y la petición continúa; si no, lanza un error y la petición se corta.

Vas a construir **una clase con dos middlewares**:

### `authenticate` — "¿quién eres?" (error 401)

1. Lee `req.headers.authorization`. Debe tener la forma `Bearer <token>`.
2. Si falta, no empieza con `Bearer` o no trae token → `UnauthorizedError`.
3. Pregunta a `this.#authService.verificarToken(token)`. Si devuelve `null` → `UnauthorizedError`.
4. Si es válido, guarda `req.usuario` y `req.token` y llama a `next()`.

### `requireRole(...roles)` — "¿puedes hacer esto?" (error 403)

Es una **fábrica**: `requireRole("admin")` *devuelve* el middleware. Ese middleware:

1. Si no hay `req.usuario` → `UnauthorizedError`.
2. Si el usuario no tiene alguno de los roles (`usuario.tieneRol(...roles)`) → `ForbiddenError`.
3. Si lo tiene → `next()`.

<details>
<summary>💡 Mini-ejemplo de la forma de un middleware y de una fábrica</summary>

```js
// middleware normal
const saludar = (req, res, next) => {
  console.log("Llegó una petición");
  next();               // sin esto la petición se queda colgada
};

// fábrica: una función que devuelve un middleware configurado
const exigirHeader = (nombre) => (req, res, next) => {
  if (!req.headers[nombre]) throw new BadRequestError(`Falta ${nombre}`);
  next();
};
```
</details>

### Conectarlo a las rutas (`routes/items.js`)

| Ruta | Quién puede |
| --- | --- |
| `GET /api/items`, `GET /api/items/:id` | Cualquiera con sesión (admin o lector) |
| `POST /api/items/:id/prestar`, `/devolver` | Cualquiera con sesión |
| `POST /api/items`, `PUT /api/items/:id`, `DELETE /api/items/:id` | **Solo admin** |
| Sin token o token inválido | 401 en todas |

> ⚠️ **Trampa clásica:** `authMiddleware.authenticate` se le pasa a Express como una función suelta. Si lo escribes como método normal (`authenticate(req, res, next) {...}`), `this` se pierde. Escríbelo como **campo con función flecha**, igual que en los controllers.

**Prueba manual con Thunder Client:**

1. `POST http://localhost:3000/api/auth/login` con `{ "username": "lector", "password": "lector123" }` → copia el `token`.
2. `GET /api/items` **sin** token → `401`.
3. `GET /api/items` con la cabecera `Authorization: Bearer <token>` → `200`.
4. `POST /api/items` con ese mismo token de lector → `403`.
5. Repite con el usuario `admin` → el `POST` debe dar `201`.
6. `POST /api/auth/logout` y vuelve a usar el token → `401`.

`npm run test:5` en verde → `git commit -m "paso 5: AuthMiddleware"`.

---

## Paso 6 — Verificación final

```bash
npm test -- --test-reporter=spec
```

Todo debe estar en verde, incluido `test:6`, que revisa que realmente uses `extends`, `super`, campos privados y `new.target` (no basta con que "funcione"). Revisa también:

- [ ] No dejaste comentarios `TODO` sin resolver.
- [ ] No hay código copiado y pegado entre `Libro` y `Revista` que debería estar en `Item`.
- [ ] El proyecto arranca con `npm start` sin errores.

`git commit -m "paso 6: todo en verde"` y `git push`.

---

## Paso 7 — Sustentación (`SUSTENTACION.md`)

Responde en `SUSTENTACION.md`, **con tus palabras** y señalando el archivo y la línea donde está cada cosa. Después, el docente te hará preguntas sobre tu código y es posible que te pida **hacer un pequeño cambio en vivo** (por ejemplo, agregar un nuevo tipo de ítem). Si entendiste los pasos 1 a 5, será sencillo.

---

## ¿Cómo se evalúa? (sobre 5.0)

| Criterio | Puntos |
| --- | --- |
| Pasos 1 a 5: pruebas automáticas en verde (0.5 por paso) | 2.5 |
| Calidad del código POO (revisión del docente) | 1.0 |
| Sustentación: `SUSTENTACION.md` y preguntas en vivo | 1.5 |

## Problemas frecuentes

| Síntoma | Causa probable |
| --- | --- |
| `Cannot read properties of undefined (reading '#repositorio')` o similar | Escribiste un método normal en lugar de función flecha: se perdió `this` |
| `Must call super constructor in derived class before accessing 'this'` | Falta `super(...)` en el constructor de la hija, o lo pusiste después de usar `this` |
| `Private field '#x' must be declared in an enclosing class` | Usaste `#x` sin declararlo arriba en la clase |
| La respuesta JSON de un ítem sale `{}` | Falta `toJSON()` |
| La petición se queda "cargando" sin responder | Tu middleware no llamó a `next()` ni lanzó error |
| `TypeError: argument handler must be a function` al arrancar | En `routes/items.js` registraste un método del controller que no existe o mal escrito |
| `EADDRINUSE` | El puerto 3000 ya está en uso: cierra el servidor anterior |

Cada lectura termina con su propia tabla de errores típicos.
