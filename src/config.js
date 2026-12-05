'use strict';

require('dotenv').config();

const config = {
  puerto: Number(process.env.PORT || process.env.SERVER_PORT || 3002),
  entorno: process.env.NODE_ENV || 'development',
  corsOrigen: process.env.CORS_ORIGIN || '*',
  jwt: {
    secreto: process.env.JWT_SECRET || ''
  },
  gestionUrl: (process.env.GESTION_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  gestionTimeoutMs: Number(process.env.GESTION_TIMEOUT_MS || 15000)
};

if (!config.jwt.secreto) {
  console.error('[config] Falta la variable de entorno JWT_SECRET.');
  process.exit(1);
}

module.exports = { config };
