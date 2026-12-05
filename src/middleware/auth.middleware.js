'use strict';

const jwt = require('jsonwebtoken');
const { config } = require('../config');

/** El servicio de reportes verifica el token por si mismo antes de generar el PDF. */
function exigirToken(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const [tipo, token] = encabezado.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({
      error: 'No se envio un token de sesion. Use el encabezado Authorization: Bearer <token>.',
      detalles: []
    });
  }

  try {
    req.usuario = jwt.verify(token, config.jwt.secreto, { algorithms: ['HS256'] });
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'El token es invalido o vencio.', detalles: [] });
  }
}

module.exports = { exigirToken };
