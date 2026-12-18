// Rutas de autenticación (ya están listas).
//
// Observa cómo se PROTEGE una ruta: el middleware va ANTES del controller.
//   router.get("/perfil", authMiddleware.authenticate, authController.perfil);
// Express ejecuta los manejadores en orden; si el middleware no llama a next(), la ruta no se ejecuta.
const express = require("express");

function createAuthRouter({ authController, authMiddleware }) {
  const router = express.Router();

  router.post("/login", authController.login); // pública
  router.get("/perfil", authMiddleware.authenticate, authController.perfil); // protegida
  router.post("/logout", authMiddleware.authenticate, authController.logout); // protegida

  return router;
}

module.exports = createAuthRouter;
