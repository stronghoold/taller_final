'use strict';

require('dotenv').config();

const config = {
  puerto: Number(process.env.PORT || process.env.SERVER_PORT || 3001),
  entorno: process.env.NODE_ENV || 'development',
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  corsOrigen: process.env.CORS_ORIGIN || '*',
  urlPublica: process.env.PUBLIC_URL || `http://localhost:${Number(process.env.PORT || 3001)}`,
  appRedirectUrl: process.env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado',
  jwt: {
    secreto: process.env.JWT_SECRET || '',
    expiracion: process.env.JWT_EXPIRES_IN || '1h'
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/auth/google/callback'
  },
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || '',
    appSecret: process.env.FACEBOOK_APP_SECRET || '',
    redirectUri: process.env.FACEBOOK_REDIRECT_URI || 'http://localhost:3001/api/auth/facebook/callback'
  },
  emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID || '',
    templateId: process.env.EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.EMAILJS_PUBLIC_KEY || '',
    privateKey: process.env.EMAILJS_PRIVATE_KEY || ''
  }
};

if (!config.jwt.secreto) {
  // Sin secreto no se puede firmar ni verificar ningun token.
  console.error('[config] Falta la variable de entorno JWT_SECRET.');
  process.exit(1);
}

module.exports = { config };
