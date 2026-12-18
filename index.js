// Punto de entrada: solo arranca el servidor. (Ya está listo, no lo modifiques.)
const { createApp } = require("./app.js");

const PORT = process.env.PORT || 3000;

createApp().listen(PORT, () => {
  console.log(`Servidor listo en http://localhost:${PORT}`);
});
