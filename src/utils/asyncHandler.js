'use strict';

/** Envia al manejador central cualquier error de un controlador asyncrono. */
function asyncHandler(controlador) {
  return (req, res, next) => Promise.resolve(controlador(req, res, next)).catch(next);
}

module.exports = { asyncHandler };
