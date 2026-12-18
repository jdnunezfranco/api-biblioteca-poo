// Agrupa todas las rutas de la API bajo /api. (Ya está listo.)
const express = require("express");
const createAuthRouter = require("./auth.js");
const createItemRouter = require("./items.js");

function createApiRouter({ authController, authMiddleware, itemController }) {
  const router = express.Router();

  router.get("/", (_req, res) => {
    res.json({
      message: "API Biblioteca - Programación Orientada a Objetos I",
      routes: [
        "GET    /api/health",
        "POST   /api/auth/login",
        "GET    /api/auth/perfil        (requiere token)",
        "POST   /api/auth/logout        (requiere token)",
        "GET    /api/items              (requiere token)",
        "GET    /api/items/:id          (requiere token)",
        "POST   /api/items              (solo admin)",
        "PUT    /api/items/:id          (solo admin)",
        "DELETE /api/items/:id          (solo admin)",
        "POST   /api/items/:id/prestar  (requiere token)",
        "POST   /api/items/:id/devolver (requiere token)",
      ],
    });
  });

  router.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  router.use("/auth", createAuthRouter({ authController, authMiddleware }));
  router.use("/items", createItemRouter({ itemController, authMiddleware }));

  return router;
}

module.exports = createApiRouter;
