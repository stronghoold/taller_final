'use strict';

const { app } = require('./app');
const { config } = require('./config');

const servidor = app.listen(config.puerto, () => {
  console.log(`[srv-gestion] Activo en http://localhost:${config.puerto}`);
  if (!config.databaseUrl) {
    console.log('[srv-gestion] Sin DATABASE_URL: usando PostgreSQL local (PGlite).');
  }
});

process.on('SIGTERM', () => {
  console.log('[srv-gestion] Cerrando...');
  servidor.close(() => process.exit(0));
});
