'use strict';

const { ApiError } = require('../errors/ApiError');
const redSocialModel = require('../models/redSocial.model');
const { validarId, validarTexto, lanzarSiHayErrores } = require('../utils/validaciones');

async function listar() {
  return redSocialModel.listar();
}

async function crear(body) {
  const detalles = [];
  const nombre = validarTexto(body.nombre, 'nombre', 60, detalles);
  lanzarSiHayErrores(detalles);

  const red = await redSocialModel.crear(nombre);
  return red.toJSON();
}

async function actualizar(idCrudo, body) {
  const detalles = [];
  const id = validarId(idCrudo, 'id', detalles);
  const nombre = validarTexto(body.nombre, 'nombre', 60, detalles);
  lanzarSiHayErrores(detalles);

  const red = await redSocialModel.actualizar(id, nombre);
  if (!red) throw new ApiError(404, 'La red social no existe.');
  return red.toJSON();
}

async function eliminar(idCrudo) {
  const detalles = [];
  const id = validarId(idCrudo, 'id', detalles);
  lanzarSiHayErrores(detalles);

  const red = await redSocialModel.buscarPorId(id);
  if (!red) throw new ApiError(404, 'La red social no existe.');

  // Regla de negocio: no se elimina una red con perfiles asociados.
  const perfiles = await redSocialModel.contarPerfiles(id);
  if (perfiles > 0) {
    throw new ApiError(409, 'No se puede eliminar una red social que tenga perfiles asociados.');
  }

  await redSocialModel.eliminar(id);
  return { mensaje: 'Red social eliminada.' };
}

module.exports = { listar, crear, actualizar, eliminar };
