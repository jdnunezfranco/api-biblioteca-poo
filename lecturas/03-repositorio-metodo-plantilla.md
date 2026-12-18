# Lectura 3 — El repositorio y el método plantilla

⏱ 20 minutos · Léela antes del **Paso 3** (`ItemRepository`).

---

## 1. ¿Qué es un repositorio?

Un **repositorio** es la clase responsable de **guardar y buscar** objetos: `create`, `getAll`, `getById`, `update`, `delete`. El resto de la aplicación le pide cosas sin saber **dónde** se guardan.

Hoy se guardan en memoria (en un `Map`). Mañana podrían ir a una base de datos: si el controller solo habla con el repositorio, **el controller no cambia**. Ya viste algo parecido en clase con `CharacterMemoryRepository`.

### Repaso: `Map` (visto en ES6)

```js
const m = new Map();
m.set(1, { titulo: "A" });         // guardar
m.get(1);                          // buscar → { titulo: "A" }
m.has(1);                          // true
m.delete(1);                       // borrar
[...m.values()];                   // todos los valores como ARREGLO
m.size;                            // cantidad
```

⚠️ **Trampa:** las claves del `Map` se comparan de forma estricta: `1` y `"1"` son claves distintas. El `id` que llega por la URL (`req.params.id`) es **texto**. Por eso `MemoryRepository.getById` hace `Number(id)` antes de buscar. Si el id no es un número (`"abc"`), `Number("abc")` da `NaN`, que no está en el `Map`, y se responde 404.

---

## 2. Clase abstracta + método plantilla (NUEVO)

Mira `controller/MemoryRepository.js` mientras lees esto.

Hay muchos repositorios que hacen **lo mismo en el fondo** (guardar en un `Map`, asignar ids, buscar, borrar) y se diferencian en **pocos detalles** (qué datos son válidos y qué objeto construir). Para no repetir, la clase padre define el **esqueleto** del algoritmo y deja **huecos** que las hijas deben llenar. Esto se llama **método plantilla** (*template method*).

Ejemplo con otro tema:

```js
class Exportador {                       // clase abstracta
  constructor() {
    if (new.target === Exportador) throw new TypeError("Es abstracta");
  }

  // MÉTODO PLANTILLA: define los pasos y su orden. Las hijas no lo cambian.
  exportar(datos) {
    this.validar(datos);                 // ← hueco 1
    const texto = this.formatear(datos); // ← hueco 2
    console.log("Guardando...", texto);
    return texto;
  }

  // Huecos que la hija DEBE sobrescribir
  validar(_datos)   { throw new Error("Implementa validar()"); }
  formatear(_datos) { throw new Error("Implementa formatear()"); }
}

class ExportadorCSV extends Exportador {
  validar(datos)   { if (!Array.isArray(datos)) throw new Error("Se esperaba un arreglo"); }
  formatear(datos) { return datos.join(","); }
}

new ExportadorCSV().exportar([1, 2, 3]);   // "1,2,3"
```

Lo importante:

- `exportar()` está escrito **una sola vez** en el padre, pero llama a `this.validar()` y `this.formatear()`.
- Cuando el objeto es un `ExportadorCSV`, JavaScript ejecuta **las versiones de la hija**. Eso es **polimorfismo**: el padre llama a un método sin saber cuál implementación se ejecutará.
- Si una hija olvida un hueco, el error `Implementa validar()` te dice exactamente qué falta.

En tu proyecto: `MemoryRepository.create()` hace *validar → construir → guardar*, y `ItemRepository` solo aporta `validar()` y `construir()`.

---

## 3. Lo que `ItemRepository` NO puede tocar

En `MemoryRepository`, el `Map` y el contador de ids son privados (`#registros`, `#siguienteId`). `ItemRepository` **no puede leerlos ni modificarlos**: tiene que usar los métodos públicos. Esto evita que una subclase descuidada rompa la numeración o el almacenamiento. Es la misma encapsulación de la Lectura 1, ahora entre padre e hija.

---

## 4. Validar en capas (sin repetir)

Hay dos niveles de validación, cada uno con su responsabilidad:

| Quién | Qué valida |
| --- | --- |
| `ItemRepository.validar()` | La **forma general**: ¿llegó un objeto?, ¿trae un `tipo` que conozco? |
| `Libro`, `Revista`, `Item` | Sus **propias reglas**: título no vacío, autor obligatorio, edición entera |

No repitas en el repositorio lo que ya valida el modelo: duplicar reglas significa tener que cambiarlas en dos sitios.

### El orden importa: "si falla, no se guarda nada"

Mira `MemoryRepository.create()`:

```js
this.validar(datos);                                       // 1. ¿forma válida?
const registro = this.construir(this.#siguienteId, datos); // 2. construir (puede lanzar error)
this.#registros.set(registro.id, registro);                // 3. guardar
this.#siguienteId += 1;                                    // 4. recién ahora se consume el id
```

Si `construir` lanza un error (por ejemplo, título vacío), los pasos 3 y 4 **nunca se ejecutan**: no se guarda un objeto a medias ni se "gasta" un id. Una de las pruebas lo verifica.

---

## 5. Elegir la clase según el `tipo`

`construir(id, datos)` debe devolver un `Libro` o una `Revista` según `datos.tipo`. Dos formas comunes:

```js
// Opción A: switch
switch (datos.tipo) {
  case "perro": return new Perro({ ...datos, id });
  case "gato":  return new Gato({ ...datos, id });
}

// Opción B: tabla que relaciona el texto con la CLASE
const TIPOS = { perro: Perro, gato: Gato };
const Clase = TIPOS[datos.tipo];
return new Clase({ ...datos, id });     // las clases también son valores: se pueden guardar y usar con new
```

### La trampa de preguntar "¿existe esa clave?"

Si usas la tabla, cuidado con **cómo** compruebas que el `tipo` es válido:

```js
const TIPOS = { perro: Perro, gato: Gato };

"toString" in TIPOS;                 // true  ← ¡todo objeto hereda toString del prototipo!
Object.hasOwn(TIPOS, "toString");    // false ← solo mira las claves propias (NUEVO)
Object.hasOwn(TIPOS, "perro");       // true
```

Con `in`, un cliente que envíe `"tipo": "toString"` pasaría tu validación y luego `new Clase(...)` fallaría con un error confuso. Hay una prueba que ataca justo ese caso.

### Por qué `{ ...datos, id }` y no `{ id, ...datos }`

Con el spread, **lo que va después gana**. Poniendo `id` al final, el id lo decide el repositorio, no el cliente. Si el JSON enviado trae `"id": 999`, se ignora.

---

## ✅ Para comprobar que entendiste

1. ¿Qué es lo que hace el método plantilla `create()` que las subclases **no** reescriben, y qué sí aportan?
2. ¿Por qué `ItemRepository` no puede hacer `this.#registros`?
3. Si `construir()` lanza un error, ¿se consume un id? ¿Por qué?
4. ¿Qué devuelve `Number("abc")` y qué ocurre después en `getById`?
5. ¿Por qué `"toString" in TIPOS` es una mala validación?

<details>
<summary>Ver respuestas</summary>

1. No reescriben el orden *validar → construir → guardar → siguiente id*. Aportan `validar()` y `construir()`.
2. Porque `#registros` es privado de `MemoryRepository`; una hija no puede acceder a él.
3. No: el id solo se incrementa después de guardar, y eso ocurre después de que `construir()` termina bien.
4. `NaN`. El `Map` no tiene esa clave, así que `getById` lanza `NotFoundError` (404).
5. Porque `in` también mira el prototipo, y `"toString"` existe ahí aunque no sea un tipo tuyo. Hay que usar `Object.hasOwn`.
</details>
