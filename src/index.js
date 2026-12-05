'use strict';

const { app } = require('./app');
const { config } = require('./config');
const { iniciarCorreo } = require('./services/email.service');

iniciarCorreo();

const servidor = app.listen(config.puerto, () => {
  console.log(`[srv-autenticacion] Activo en http://localhost:${config.puerto}`);
  if (!config.databaseUrl) {
    console.log('[srv-autenticacion] Sin DATABASE_URL: usando PostgreSQL local (PGlite).');
  }
});

process.on('SIGTERM', () => {
  console.log('[srv-autenticacion] Cerrando...');
  servidor.close(() => process.exit(0));
});
