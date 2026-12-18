// ============================================================================
// PASO 4 · ItemController  (composición / inyección de dependencias)
// Teoría: lecturas/04-controller-router-composicion.md
// Instrucciones completas en el README. Verifica con:  npm run test:4
//
// Usa controller/AuthController.js como modelo.
// ============================================================================

class ItemController {
  #repositorio;

  // Composición: el controller NO hereda del repositorio, lo RECIBE y lo usa.
  constructor({ repositorio }) {
    this.#repositorio = repositorio;
  }

  // EJEMPLO ya hecho. Observa que es una función flecha para que `this` no se pierda.
  listar = (_req, res) => {
    res.json(this.#repositorio.getAll());
  };

  // TODO 4.1 · obtener   → responde con el ítem cuyo id viene en req.params.id.
  // TODO 4.2 · crear     → crea con req.body y responde 201 con el ítem creado.
  // TODO 4.3 · actualizar → actualiza (id en req.params.id, datos en req.body) y responde 200.
  // TODO 4.4 · eliminar  → elimina y responde { message: "Ítem eliminado", item }.
  // TODO 4.5 · prestar   → busca el ítem y llama a su método prestar(); responde con el ítem.
  // TODO 4.6 · devolver  → busca el ítem y llama a su método devolver(); responde con el ítem.
  //
  // Recuerda: NO uses try/catch. Si el repositorio o el modelo lanzan un error,
  // Express lo envía solo al errorHandler y responde con el código correcto (400, 404, 409...).
}

module.exports = ItemController;
