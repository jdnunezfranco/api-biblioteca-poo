const express = require("express");

// ============================================================================
// PASO 4 (rutas) y PASO 5 (protección con el middleware)
// Teoría: lecturas/04-controller-router-composicion.md (rutas) y 05-middleware-autenticacion.md (protección)
// Instrucciones completas en el README. Verifica con:  npm run test:4  y  npm run test:5
// ============================================================================

function createItemRouter({ itemController, authMiddleware }) {
  const router = express.Router();

  // EJEMPLO ya hecho:
  router.get("/", itemController.listar);

  // TODO 4.7 · Registra las demás rutas (ver tabla en el README):
  //            GET    /:id            → obtener
  //            POST   /               → crear
  //            PUT    /:id            → actualizar
  //            DELETE /:id            → eliminar
  //            POST   /:id/prestar    → prestar
  //            POST   /:id/devolver   → devolver

  // TODO 5.3 · (Paso 5) Cuando tu AuthMiddleware esté listo, protege las rutas:
  //            - Todo el router exige sesión iniciada:  router.use(authMiddleware.authenticate)
  //              (¡debe ir ANTES de las rutas!)
  //            - Crear, actualizar y eliminar solo para "admin": usa authMiddleware.requireRole("admin")
  //              como middleware intermedio en esas rutas.

  return router;
}

module.exports = createItemRouter;
