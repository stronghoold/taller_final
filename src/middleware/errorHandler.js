'use strict';

const { ApiError } = require('../errors/ApiError');

function noEncontrado(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada.', detalles: [] });
}

/** Manejador central: traduce cualquier error a un codigo HTTP y un JSON uniforme. */
function manejadorErrores(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    return res.status(error.estado).json({ error: error.message, detalles: error.detalles });
  }

  if (error && error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la peticion no es un JSON valido.', detalles: [] });
  }

  if (error && error.code === '23505') {
    return res.status(409).json({ error: 'El registro ya existe.', detalles: [] });
  }

  console.error('[error]', error);
  return res.status(500).json({ error: 'Error interno del servidor.', detalles: [] });
}

module.exports = { noEncontrado, manejadorErrores };
