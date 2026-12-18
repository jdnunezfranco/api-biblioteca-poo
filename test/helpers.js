// Utilidades para las pruebas. No necesitas modificar este archivo.
const { createApp } = require("../app.js");

/** Arranca la API en un puerto libre y devuelve funciones para usarla. */
async function iniciarServidor(opciones = {}) {
  const app = createApp({ logs: false, ...opciones });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  async function pedir(metodo, ruta, { token, body } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const respuesta = await fetch(base + ruta, {
      method: metodo,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const texto = await respuesta.text();
    let json;
    try {
      json = JSON.parse(texto);
    } catch {
      json = undefined;
    }
    return { status: respuesta.status, body: json, texto };
  }

  async function cerrar() {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }

  return { pedir, cerrar };
}

/** Inicia sesión con un usuario de prueba y devuelve su token. */
async function obtenerToken(pedir, username, password) {
  const { status, body } = await pedir("POST", "/api/auth/login", {
    body: { username, password },
  });
  if (status !== 200) throw new Error(`No se pudo iniciar sesión como ${username} (status ${status})`);
  return body.token;
}

// Middleware "falso" que deja pasar todo. Permite probar el paso 4 (controller y router)
// sin depender de que el paso 5 (middleware real) esté terminado.
const middlewareAbierto = {
  authenticate: (req, _res, next) => next(),
  requireRole: () => (_req, _res, next) => next(),
};

module.exports = { iniciarServidor, obtenerToken, middlewareAbierto };
