'use strict';

require('dotenv').config();

const config = {
  puerto: Number(process.env.PORT || process.env.SERVER_PORT || 3000),
  entorno: process.env.NODE_ENV || 'development',
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  corsOrigen: process.env.CORS_ORIGIN || '*',
  jwt: {
    secreto: process.env.JWT_SECRET || ''
  }
};

if (!config.jwt.secreto) {
  console.error('[config] Falta la variable de entorno JWT_SECRET.');
  process.exit(1);
}

module.exports = { config };
