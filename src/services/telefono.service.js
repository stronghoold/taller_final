'use strict';

const { ApiError } = require('../errors/ApiError');
const telefonoModel = require('../models/telefono.model');
const usuarioModel = require('../models/usuario.model');
const {
  validarId,
  validarTelefono,
  validarTipoTelefono,
  lanzarSiHayErrores
} = require('../utils/validaciones');

function leerDatos(body) {
  const detalles = [];
  const numero = validarTelefono(body.numero, detalles);
  const tipo = validarTipoTelefono(body.tipo, detalles);
  lanzarSiHayErrores(detalles);
  return { numero, tipo };
}

async function verificarPersona(usuarioId) {
  const usuario = await usuarioModel.buscarActiva(usuarioId);
  if (!usuario) throw new ApiError(400, 'La persona indicada no existe o esta inactiva.');
}

async function listar() {
  const telefonos = await telefonoModel.listar();
  return telefonos.map((telefono) => telefono.toJSON());
}

async function listarPorUsuario(usuarioIdCrudo) {
  const detalles = [];
  const usuarioId = validarId(usuarioIdCrudo, 'usuarioId', detalles);
  lanzarSiHayErrores(detalles);

  await verificarPersona(usuarioId);
  const telefonos = await telefonoModel.listarPorUsuario(usuarioId);
  return telefonos.map((telefono) => telefono.toJSON());
}

async function crear(body) {
  const detalles = [];
  const usuarioId = validarId(body.usuarioId, 'usuarioId', detalles);
  lanzarSiHayErrores(detalles);
  const { numero, tipo } = leerDatos(body);
  const activo = body.activo === undefined ? true : Boolean(body.activo);

  await verificarPersona(usuarioId);
  const telefono = await telefonoModel.crear({ numero, tipo, activo, usuarioId });
  return telefono.toJSON();
}

async function actualizar(idCrudo, body) {
  const detalles = [];
  const id = validarId(idCrudo, 'id', detalles);
  lanzarSiHayErrores(detalles);

  const actual = await telefonoModel.buscarPorId(id);
  if (!actual) throw new ApiError(404, 'El telefono no existe.');

  const datos = actual.toJSON();
  const usuarioId = body.usuarioId === undefined
    ? datos.usuarioId
    : validarId(body.usuarioId, 'usuarioId', detalles);
  lanzarSiHayErrores(detalles);

  const { numero, tipo } = leerDatos({
    numero: body.numero === undefined ? datos.numero : body.numero,
    tipo: body.tipo === undefined ? datos.tipo : body.tipo
  });
  const activo = body.activo === undefined ? datos.activo : Boolean(body.activo);

  await verificarPersona(usuarioId);
  const telefono = await telefonoModel.actualizar(id, { numero, tipo, activo, usuarioId });
  return telefono.toJSON();
}

async function eliminar(idCrudo) {
  const detalles = [];
  const id = validarId(idCrudo, 'id', detalles);
  lanzarSiHayErrores(detalles);

  const eliminado = await telefonoModel.eliminar(id);
  if (!eliminado) throw new ApiError(404, 'El telefono no existe.');
  return { mensaje: 'Telefono eliminado.' };
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
