'use strict';

const { ApiError } = require('../errors/ApiError');

function noEncontrado(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada.', detalles: [] });
}

/**
 * Manejador central. Traduce el codigo nativo de PostgreSQL:
 * 23505 = duplicado (409), 23503 = llave foranea (400 al crear/actualizar,
 * 409 al borrar algo relacionado).
 */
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

  if (error && error.code === '23503') {
    if (req.method === 'DELETE') {
      return res.status(409).json({
        error: 'No se puede eliminar el registro porque tiene datos relacionados.',
        detalles: []
      });
    }
    return res.status(400).json({
      error: 'La referencia enviada no existe.',
      detalles: []
    });
  }

  console.error('[error]', error);
  return res.status(500).json({ error: 'Error interno del servidor.', detalles: [] });
}

module.exports = { noEncontrado, manejadorErrores };
