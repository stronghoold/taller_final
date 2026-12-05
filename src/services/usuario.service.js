'use strict';

const { ApiError } = require('../errors/ApiError');
const usuarioModel = require('../models/usuario.model');
const telefonoModel = require('../models/telefono.model');
const perfilSocialModel = require('../models/perfilSocial.model');
const {
  validarId,
  validarTexto,
  validarFechaNacimiento,
  lanzarSiHayErrores
} = require('../utils/validaciones');

function leerDatos(body) {
  const detalles = [];
  const nombre = validarTexto(body.nombre, 'nombre', 100, detalles);
  const fechaNacimiento = validarFechaNacimiento(body.fechaNacimiento, detalles);
  const ciudad = validarTexto(body.ciudad, 'ciudad', 80, detalles);
  lanzarSiHayErrores(detalles);
  return { nombre, fechaNacimiento, ciudad };
}

async function listar() {
  const usuarios = await usuarioModel.listarActivas();
  return usuarios.map((usuario) => usuario.toJSON());
}

/** Detalle de una persona con sus telefonos y perfiles sociales. */
async function obtener(idCrudo) {
  const detalles = [];
  const id = validarId(idCrudo, 'id', detalles);
  lanzarSiHayErrores(detalles);

  const usuario = await usuarioModel.buscarActiva(id);
  if (!usuario) throw new ApiError(404, 'La persona no existe o esta inactiva.');

  const telefonos = await telefonoModel.listarPorUsuario(id);
  const perfiles = await perfilSocialModel.listarPorUsuario(id);

  return {
    ...usuario.toJSON(),
    telefonos: telefonos.map((telefono) => telefono.toJSON()),
    perfilesSociales: perfiles.map((perfil) => perfil.toJSON())
  };
}

/** Todos los datos en una sola respuesta (lo usa el microservicio de reportes). */
async function detalleCompleto() {
  const usuarios = await usuarioModel.listarActivas();
  const telefonos = await telefonoModel.listar();
  const perfiles = await perfilSocialModel.listar();

  const telefonosPorUsuario = new Map();
  for (const telefono of telefonos) {
    const datos = telefono.toJSON();
    if (!telefonosPorUsuario.has(datos.usuarioId)) telefonosPorUsuario.set(datos.usuarioId, []);
    telefonosPorUsuario.get(datos.usuarioId).push(datos);
  }

  const perfilesPorUsuario = new Map();
  for (const perfil of perfiles) {
    const datos = perfil.toJSON();
    if (!perfilesPorUsuario.has(datos.usuarioId)) perfilesPorUsuario.set(datos.usuarioId, []);
    perfilesPorUsuario.get(datos.usuarioId).push(datos);
  }

  return usuarios.map((usuario) => {
    const datos = usuario.toJSON();
    return {
      ...datos,
      telefonos: telefonosPorUsuario.get(datos.id) || [],
      perfilesSociales: perfilesPorUsuario.get(datos.id) || []
    };
  });
}

async function crear(body) {
  const datos = leerDatos(body);
  const usuario = await usuarioModel.crear(datos);
  return usuario.toJSON();
}

async function actualizar(idCrudo, body) {
  const detalles = [];
  const id = validarId(idCrudo, 'id', detalles);
  lanzarSiHayErrores(detalles);

  const datos = leerDatos(body);
  const usuario = await usuarioModel.actualizar(id, datos);
  if (!usuario) throw new ApiError(404, 'La persona no existe o esta inactiva.');
  return usuario.toJSON();
}

async function eliminar(idCrudo) {
  const detalles = [];
  const id = validarId(idCrudo, 'id', detalles);
  lanzarSiHayErrores(detalles);

  const eliminado = await usuarioModel.eliminarLogico(id);
  if (!eliminado) throw new ApiError(404, 'La persona no existe o ya estaba inactiva.');
  return { mensaje: 'Persona eliminada (borrado logico).' };
}

module.exports = { listar, obtener, detalleCompleto, crear, actualizar, eliminar };
