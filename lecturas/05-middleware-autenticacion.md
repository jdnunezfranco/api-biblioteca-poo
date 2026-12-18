# Lectura 5 — Middleware, autenticación y autorización

⏱ 30 minutos · Léela antes del **Paso 5** (`AuthMiddleware`).

---

## 1. Middleware (repaso de Express)

En la lección de Express viste que un middleware es código que se ejecuta **entre la petición y la respuesta**, y que recibe `next` para pasar el control al siguiente. Es una **cadena**: la petición pasa por cada eslabón en el orden en que se registraron.

```js
// Un middleware: (req, res, next)
const registrarHora = (req, res, next) => {
  console.log("Llegó una petición a las", new Date().toLocaleTimeString());
  next();                       // ← pasa al siguiente eslabón
};

router.get("/", registrarHora, controller.listar);   // registrarHora corre ANTES de listar
```

Un middleware tiene exactamente **tres salidas**:

| Qué hace | Resultado |
| --- | --- |
| Llama a `next()` | La petición continúa |
| Lanza un error (`throw`) | La cadena se corta y salta al `errorHandler` (Lectura 4) |
| Responde él mismo (`res.json(...)`) | La cadena también termina |

⚠️ **Si no hace ninguna de las tres**, la petición se queda colgada para siempre. Es el error más común.

### Los middlewares se comunican por `req`

Como `req` viaja por toda la cadena, un middleware puede **dejar datos** para los siguientes:

```js
const ponerHora = (req, res, next) => {
  req.horaLlegada = Date.now();   // se agrega al objeto req
  next();
};
// ahora controller.listar puede leer req.horaLlegada
```

Así van a funcionar tus middlewares: `authenticate` deja `req.usuario` y `req.token`, y `requireRole` los lee.

---

## 2. Un middleware como clase (NUEVO)

Tu `AuthMiddleware` es una **clase** porque necesita guardar una dependencia: el `AuthService`. Se lo entregan por el constructor (inyección de dependencias, Lectura 4) y lo guarda en un campo privado:

```js
class LimitadorMiddleware {
  #limite;
  constructor({ limite }) { this.#limite = limite; }

  revisar = (req, res, next) => {          // función flecha: this = la instancia
    if (Number(req.headers["x-contador"]) > this.#limite) {
      throw new Error("Demasiadas peticiones");
    }
    next();
  };
}
```

Las funciones flecha son indispensables aquí por la misma razón que en el controller: Express recibe la función suelta.

---

## 3. Autenticación vs. autorización (repaso de la lección Authentication)

| | Pregunta | Ejemplo del curso | Si falla |
| --- | --- | --- | --- |
| **Autenticación** | ¿Quién eres? | Un cliente del banco inicia sesión con usuario y contraseña | **401** Unauthorized |
| **Autorización** | ¿Qué puedes hacer? | Ese cliente no puede ver cuentas de otros; un administrador sí | **403** Forbidden |

Aunque `401` se llame "Unauthorized", en realidad significa *"no estás autenticado"*. Y `403` significa *"sé quién eres, pero no tienes permiso"*.

En el proyecto:

- `authenticate` → autenticación → 401
- `requireRole(...)` → autorización → 403

---

## 4. Sesiones, tokens y JWT (repaso) y lo que hace este proyecto

Repaso de la lección Authentication:

- HTTP es **sin estado**: cada petición es independiente; el servidor no recuerda quién eres.
- Tras verificar tus credenciales, el sistema entrega un **token**; con él no tienes que volver a enviar la contraseña mientras sea válido, y se invalida al cerrar sesión.
- Un **JWT** es un token que **contiene** la información (header, payload y firma), así que el servidor no necesita guardarlo.
- **Passport** es un middleware que autentica la petición: si falla responde 401; si funciona, deja el usuario en `req.user` y sigue al siguiente controlador.

**Tu `authenticate` hace el mismo trabajo que `passport.authenticate`**, con estas diferencias didácticas:

| En el curso (Passport / JWT) | En este proyecto |
| --- | --- |
| El usuario queda en `req.user` | El usuario queda en `req.usuario` (y el token en `req.token`) |
| El JWT se firma y se verifica con una clave | Es un token **aleatorio** que `AuthService` guarda en memoria; `verificarToken(token)` devuelve el `Usuario` o `null` |
| Falla → 401 | Falla → 401 |

Como el servicio **sí guarda** las sesiones, `logout` puede invalidarlas de verdad (con un JWT puro eso es más difícil precisamente porque el servidor no guarda nada). En un proyecto real usarías JWT o sesiones con una librería probada y una base de datos; aquí se simplifica para que te concentres en el middleware.

### Cómo viaja el token

El cliente lo envía en cada petición en la cabecera:

```
Authorization: Bearer 3f9a8c...
```

`Bearer` es el **esquema** ("portador") y lo que sigue es el token.

---

## 5. Leer la cabecera con cuidado

Algunas herramientas del lenguaje que te serán útiles:

```js
req.headers.authorization        // las cabeceras llegan con claves en MINÚSCULAS; puede ser undefined
```

**Operador `??` (NUEVO):** devuelve el valor de la derecha solo si el de la izquierda es `null` o `undefined`:

```js
undefined ?? "valor por defecto";   // "valor por defecto"
"" ?? "valor por defecto";          // ""   (el texto vacío SÍ cuenta como un valor)
0 ?? 5;                             // 0
0 || 5;                             // 5    (|| descarta cualquier valor "falso")
```

**`split` y destructuring de arreglos (visto en ES6):**

```js
const [esquema, valor] = "Token abc123".split(" ");   // esquema = "Token", valor = "abc123"
const [a, b] = "".split(" ");                          // a = "", b = undefined
```

Piensa qué pasa en cada caso malo: ¿cabecera ausente?, ¿sin token después de la palabra?, ¿esquema distinto de `Bearer`? Tu código debe devolver 401 en todos y **nunca romperse** con un error de JavaScript (eso daría un 500).

---

## 6. Fábrica de middlewares y closures (repaso de JS Avanzado II)

`requireRole("admin")` se usa **al registrar la ruta**, con un argumento. Pero un middleware se ejecuta con `(req, res, next)`. ¿Cómo se juntan ambas cosas? Con una **fábrica**: una función que **devuelve** el middleware ya configurado.

En JS Avanzado II viste la *function factory* (`hacerSaludo('es')`) y los **closures**: la función interna **recuerda** las variables de la externa aunque esta ya terminó. Es exactamente lo mismo:

```js
const exigirHeader = (nombre) => {          // función externa: recibe la configuración
  return (req, res, next) => {              // función interna: el middleware real
    if (!req.headers[nombre]) {             // ← "nombre" sigue disponible: closure
      throw new BadRequestError(`Falta la cabecera ${nombre}`);
    }
    next();
  };
};

router.get("/", exigirHeader("x-idioma"), controller.listar);
router.get("/otra", exigirHeader("x-pais"), controller.otra);    // cada uno recuerda su propio nombre
```

Para tu `requireRole(...roles)`: el `...roles` es un **parámetro rest** (visto en ES6): junta todos los argumentos en un arreglo, así `requireRole("admin")` y `requireRole("admin", "lector")` funcionan.

Al registrar la ruta se **ejecuta** la fábrica (con paréntesis) y se obtiene el middleware:

```js
router.post("/", authMiddleware.requireRole("admin"), controller.crear);
//                ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ esto ya DEVUELVE una función (req, res, next)
```

En cambio `authenticate` **no** es fábrica: se pasa sin paréntesis (`router.use(authMiddleware.authenticate)`).

---

## 7. El orden de los middlewares

```js
router.use(authMiddleware.authenticate);          // ① primero: ¿quién eres?
router.get("/", controller.listar);               //   todo lo registrado DESPUÉS pasa por ①
router.post("/", requireRole("admin"), controller.crear);   // ② luego: ¿puedes?, y recién el controller
```

- `requireRole` **depende** de `req.usuario`, que lo deja `authenticate`. Por eso `authenticate` va **antes**. Si `requireRole` se ejecuta sin `req.usuario`, debe responder **401** (no 403: ni siquiera sabe quién es).
- Si pones `router.use(authenticate)` **después** de registrar las rutas, esas rutas quedan **sin protección**. Revisa que todas las pruebas de "sin token → 401" pasen.

---

## 8. Probar el flujo completo

1. `POST /api/auth/login` con `{ "username": "lector", "password": "lector123" }` → copia el `token`.
2. En Thunder Client (pestaña **Auth** → **Bearer**) o Postman (pestaña **Authorization** → *Bearer Token*), pega el token.
3. `GET /api/items` → 200. Sin token → 401.
4. `POST /api/items` con el token de `lector` → 403. Con el de `admin` → 201.

---

## ✅ Para comprobar que entendiste

1. ¿Cuándo se usa 401 y cuándo 403?
2. ¿Por qué `requireRole("admin")` necesita ser una fábrica?
3. ¿Cómo "recuerda" el middleware interno los roles que se pidieron? ¿Cómo se llama ese mecanismo?
4. ¿Qué pasa si tu middleware no llama a `next()` ni lanza un error?
5. ¿Qué diferencia hay entre `"" ?? "x"` y `"" || "x"`?
6. ¿Por qué `requireRole` debe ir después de `authenticate`?

<details>
<summary>Ver respuestas</summary>

1. 401 si no sabemos quién es (falta o es inválido el token); 403 si sabemos quién es pero su rol no alcanza.
2. Porque necesita recibir los roles al registrar la ruta, pero a la vez debe ser una función `(req, res, next)`. La fábrica recibe la configuración y devuelve el middleware.
3. Con un **closure**: la función interna conserva acceso a las variables de la externa.
4. La petición se queda colgada sin respuesta.
5. `"" ?? "x"` da `""` (solo reemplaza `null`/`undefined`); `"" || "x"` da `"x"` (reemplaza cualquier valor falso).
6. Porque `requireRole` lee `req.usuario`, que deja `authenticate`.
</details>

### Errores típicos de este paso

| Síntoma | Causa |
| --- | --- |
| `Cannot read properties of undefined (reading '#authService')` | `authenticate` o `requireRole` son métodos normales, no funciones flecha |
| Todas las rutas dan 500 | Tu middleware lanza un `Error` genérico en vez de `UnauthorizedError`/`ForbiddenError` |
| La ruta con `requireRole` "no hace nada" | Escribiste `requireRole` sin ejecutarla (faltan los paréntesis y el rol) |
| `requireRole("admin")` deja pasar a todos | Olvidaste llamar a `next()`, o no estás comprobando el rol |
| Todo da 401 aunque el token sea correcto | Estás comparando mal el esquema (`"Bearer"` con mayúscula) o separando mal la cabecera |
| Rutas sin proteger | `router.use(authenticate)` quedó después de las rutas |
