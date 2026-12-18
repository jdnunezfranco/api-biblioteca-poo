# Sustentación — POO I

**Nombre:** 
**Fecha:** 
**Enlace del repositorio:** 

> Responde con **tus propias palabras** (2 a 5 líneas por pregunta). Indica siempre el **archivo y la línea** donde se ve lo que explicas. Las respuestas copiadas o genéricas no suman.

---

### 1. Clase abstracta
¿Por qué `new Item(...)` lanza un error? ¿Qué es `new.target` y cómo ayuda a que `Item` sea abstracta? ¿Qué ventaja tiene que `Item` obligue a sus hijas a implementar `calcularMulta()`?

**Respuesta:**

**Dónde está en mi código (archivo:línea):**

### 2. Encapsulación
¿Qué diferencia hay entre `#titulo` y `_titulo`? ¿Por qué `id` no tiene setter? ¿Por qué el estado `disponible` solo cambia con `prestar()` y `devolver()`?

**Respuesta:**

**Dónde está en mi código (archivo:línea):**

### 3. Herencia
¿Qué hace `super(...)` en el constructor de `Libro`? ¿Qué error aparece si lo olvido y por qué? ¿Qué hace `super.toJSON()` y por qué es mejor que copiar los campos del padre?

**Respuesta:**

**Dónde está en mi código (archivo:línea):**

### 4. Polimorfismo
Tengo un arreglo con libros y revistas mezclados. ¿Cómo calculo el total de multas sin usar `if` por tipo? Señala **dos** lugares de mi proyecto donde hay polimorfismo.

**Respuesta:**

**Dónde está en mi código (archivo:línea):**

### 5. Composición e inyección de dependencias
¿Por qué `ItemController` recibe el repositorio por el constructor en lugar de heredar de él o crearlo por dentro? ¿Qué ventaja se vio en las pruebas del paso 4 (donde se usó un middleware falso)?

**Respuesta:**

**Dónde está en mi código (archivo:línea):**

### 6. `this` y middleware
¿Por qué los métodos del controller y del middleware son funciones flecha? ¿Qué pasaría con `this` si fueran métodos normales? Explica con tus palabras la diferencia entre el error **401** y el **403**, y por qué `requireRole("admin")` es una fábrica.

**Respuesta:**

**Dónde está en mi código (archivo:línea):**

---

### Autoevaluación

- Lo que más me costó:
- Lo que aprendí:
- Si tuviera que agregar un nuevo tipo de ítem (por ejemplo, `Dvd`), tendría que modificar estos archivos:
