'use strict';

const { app } = require('./app');
const { config } = require('./config');

const servidor = app.listen(config.puerto, () => {
  console.log(`[srv-reportes] Activo en http://localhost:${config.puerto}`);
  console.log(`[srv-reportes] Consulta gestion de personal en ${config.gestionUrl}`);
});

process.on('SIGTERM', () => {
  console.log('[srv-reportes] Cerrando...');
  servidor.close(() => process.exit(0));
});
