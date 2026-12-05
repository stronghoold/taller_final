'use strict';

const { GoogleStrategy } = require('./google.strategy');
const { FacebookStrategy } = require('./facebook.strategy');
const { ApiError } = require('../errors/ApiError');

/**
 * Patron Factory Method: crea la estrategia del proveedor pedido y valida que
 * sus credenciales esten configuradas. El resto del codigo no conoce las
 * clases concretas, solo la interfaz de estrategia.
 */
function crearEstrategiaOAuth(proveedor) {
  let estrategia;

  switch (String(proveedor).toLowerCase()) {
    case 'google':
      estrategia = new GoogleStrategy();
      break;
    case 'facebook':
      estrategia = new FacebookStrategy();
      break;
    default:
      throw new ApiError(404, `Proveedor OAuth no soportado: ${proveedor}`);
  }

  if (!estrategia.configurado) {
    throw new ApiError(
      503,
      `El ingreso con ${estrategia.nombreVisible} no esta configurado en el servidor.`
    );
  }

  return estrategia;
}

module.exports = { crearEstrategiaOAuth };
