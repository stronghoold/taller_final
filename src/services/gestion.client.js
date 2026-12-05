'use strict';

const { config } = require('../config');
const { ApiError } = require('../errors/ApiError');

/**
 * Patron Adapter: adapta la respuesta HTTP del microservicio de gestion al
 * arreglo de personas que consume el generador de PDF. La direccion viene de
 * una variable de entorno; nunca se escribe fija en el codigo.
 */
async function obtenerPersonas(token) {
  const url = `${config.gestionUrl}/api/usuarios/detalle-completo`;

  let respuesta;
  try {
    respuesta = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      signal: AbortSignal.timeout(config.gestionTimeoutMs)
    });
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw new ApiError(503, 'El servicio de gestion de personal tardo demasiado en responder.');
    }
    throw new ApiError(502, 'No fue posible comunicarse con el servicio de gestion de personal.');
  }

  if (respuesta.status === 401) {
    throw new ApiError(401, 'El servicio de gestion de personal rechazo el token.');
  }

  if (!respuesta.ok) {
    throw new ApiError(502, `El servicio de gestion respondio con estado ${respuesta.status}.`);
  }

  try {
    const datos = await respuesta.json();
    if (!Array.isArray(datos)) throw new Error('Formato inesperado');
    return datos;
  } catch (error) {
    throw new ApiError(502, 'El servicio de gestion devolvio una respuesta con formato invalido.');
  }
}

module.exports = { obtenerPersonas };
