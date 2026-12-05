'use strict';

const { config } = require('../config');
const { ApiError } = require('../errors/ApiError');

const AUTORIZACION = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN = 'https://oauth2.googleapis.com/token';
const PERFIL = 'https://www.googleapis.com/oauth2/v3/userinfo';

/**
 * Patron Strategy: implementa la misma interfaz que FacebookStrategy
 * (urlAutorizacion, intercambiarCodigo, obtenerPerfil) para el flujo
 * Authorization Code de Google.
 */
class GoogleStrategy {
  get proveedor() {
    return 'google';
  }

  get nombreVisible() {
    return 'Google';
  }

  get configurado() {
    return Boolean(config.google.clientId && config.google.clientSecret);
  }

  urlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: config.google.clientId,
      redirect_uri: config.google.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account'
    });
    return `${AUTORIZACION}?${parametros.toString()}`;
  }

  async intercambiarCodigo(code) {
    const respuesta = await fetch(TOKEN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: config.google.clientId,
        client_secret: config.google.clientSecret,
        redirect_uri: config.google.redirectUri,
        grant_type: 'authorization_code'
      }),
      signal: AbortSignal.timeout(10000)
    });
    if (!respuesta.ok) {
      throw new ApiError(502, 'Google rechazo el codigo de autorizacion.');
    }
    const datos = await respuesta.json();
    if (!datos.access_token) throw new ApiError(502, 'Google no entrego un token de acceso.');
    return datos.access_token;
  }

  async obtenerPerfil(accessToken) {
    const respuesta = await fetch(PERFIL, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(10000)
    });
    if (!respuesta.ok) throw new ApiError(502, 'No fue posible leer el perfil de Google.');
    const datos = await respuesta.json();
    if (!datos.email) {
      throw new ApiError(400, 'La cuenta de Google no entrego un correo electronico.');
    }
    return {
      proveedorId: String(datos.sub || datos.email),
      correo: String(datos.email).trim().toLowerCase(),
      nombre: datos.name || String(datos.email).split('@')[0]
    };
  }
}

module.exports = { GoogleStrategy };
