'use strict';

const { config } = require('../config');
const { ApiError } = require('../errors/ApiError');

const VERSION = 'v20.0';
const AUTORIZACION = `https://www.facebook.com/${VERSION}/dialog/oauth`;
const TOKEN = `https://graph.facebook.com/${VERSION}/oauth/access_token`;
const PERFIL = `https://graph.facebook.com/${VERSION}/me`;

/**
 * Patron Strategy: misma interfaz que GoogleStrategy, adaptando la respuesta
 * de Facebook al formato comun { proveedorId, correo, nombre }.
 */
class FacebookStrategy {
  get proveedor() {
    return 'facebook';
  }

  get nombreVisible() {
    return 'Facebook';
  }

  get configurado() {
    return Boolean(config.facebook.appId && config.facebook.appSecret);
  }

  urlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: config.facebook.appId,
      redirect_uri: config.facebook.redirectUri,
      response_type: 'code',
      scope: 'email,public_profile',
      state
    });
    return `${AUTORIZACION}?${parametros.toString()}`;
  }

  async intercambiarCodigo(code) {
    const parametros = new URLSearchParams({
      client_id: config.facebook.appId,
      client_secret: config.facebook.appSecret,
      redirect_uri: config.facebook.redirectUri,
      code
    });
    const respuesta = await fetch(`${TOKEN}?${parametros.toString()}`, {
      signal: AbortSignal.timeout(10000)
    });
    if (!respuesta.ok) {
      throw new ApiError(502, 'Facebook rechazo el codigo de autorizacion.');
    }
    const datos = await respuesta.json();
    if (!datos.access_token) throw new ApiError(502, 'Facebook no entrego un token de acceso.');
    return datos.access_token;
  }

  async obtenerPerfil(accessToken) {
    const parametros = new URLSearchParams({
      fields: 'id,name,email',
      access_token: accessToken
    });
    const respuesta = await fetch(`${PERFIL}?${parametros.toString()}`, {
      signal: AbortSignal.timeout(10000)
    });
    if (!respuesta.ok) throw new ApiError(502, 'No fue posible leer el perfil de Facebook.');
    const datos = await respuesta.json();
    // B4: hay cuentas de Facebook sin correo asociado. Se controla con un error claro.
    if (!datos.email) {
      throw new ApiError(
        400,
        'La cuenta de Facebook no entrego un correo electronico. Autorice el permiso de correo o use otro metodo de ingreso.'
      );
    }
    return {
      proveedorId: String(datos.id),
      correo: String(datos.email).trim().toLowerCase(),
      nombre: datos.name || 'Usuario de Facebook'
    };
  }
}

module.exports = { FacebookStrategy };
