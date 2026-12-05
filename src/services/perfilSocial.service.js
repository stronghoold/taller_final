'use strict';

const { ApiError } = require('../errors/ApiError');
const perfilSocialModel = require('../models/perfilSocial.model');
const redSocialModel = require('../models/redSocial.model');
const usuarioModel = require('../models/usuario.model');
const { validarId, validarUrl, lanzarSiHayErrores } = require('../utils/validaciones');

async function listar() {
  const perfiles = await perfilSocialModel.listar();
  return perfiles.map((perfil) => perfil.toJSON());
}

async function listarPorUsuario(usuarioIdCrudo) {
  const detalles = [];
  const usuarioId = validarId(usuarioIdCrudo, 'usuarioId', detalles);
  lanzarSiHayErrores(detalles);

  const usuario = await usuarioModel.buscarActiva(usuarioId);
  if (!usuario) throw new ApiError(404, 'La persona no existe o esta inactiva.');

  const perfiles = await perfilSocialModel.listarPorUsuario(usuarioId);
  return perfiles.map((perfil) => perfil.toJSON());
}

async function crear(body) {
  const detalles = [];
  const redSocialId = validarId(body.redSocialId, 'redSocialId', detalles);
  const usuarioId = validarId(body.usuarioId, 'usuarioId', detalles);
  const urlPerfil = validarUrl(body.urlPerfil, 'urlPerfil', detalles);
  lanzarSiHayErrores(detalles);

  const red = await redSocialModel.buscarPorId(redSocialId);
  if (!red) throw new ApiError(400, 'La red social indicada no existe.');

  const usuario = await usuarioModel.buscarActiva(usuarioId);
  if (!usuario) throw new ApiError(400, 'La persona indicada no existe o esta inactiva.');

  // Una persona no puede tener dos perfiles en la misma red social.
  const existente = await perfilSocialModel.buscar(redSocialId, usuarioId);
  if (existente) throw new ApiError(409, 'La persona ya tiene un perfil en esa red social.');

  const perfil = await perfilSocialModel.crear({ redSocialId, usuarioId, urlPerfil });
  return perfil.toJSON();
}

async function actualizar(redSocialIdCrudo, usuarioIdCrudo, body) {
  const detalles = [];
  const redSocialId = validarId(redSocialIdCrudo, 'redSocialId', detalles);
  const usuarioId = validarId(usuarioIdCrudo, 'usuarioId', detalles);
  const urlPerfil = validarUrl(body.urlPerfil, 'urlPerfil', detalles);
  lanzarSiHayErrores(detalles);

  const perfil = await perfilSocialModel.actualizar({ redSocialId, usuarioId, urlPerfil });
  if (!perfil) throw new ApiError(404, 'El perfil social no existe.');
  return perfil.toJSON();
}

async function eliminar(redSocialIdCrudo, usuarioIdCrudo) {
  const detalles = [];
  const redSocialId = validarId(redSocialIdCrudo, 'redSocialId', detalles);
  const usuarioId = validarId(usuarioIdCrudo, 'usuarioId', detalles);
  lanzarSiHayErrores(detalles);

  const eliminado = await perfilSocialModel.eliminar(redSocialId, usuarioId);
  if (!eliminado) throw new ApiError(404, 'El perfil social no existe.');
  return { mensaje: 'Perfil social eliminado.' };
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
