'use strict';

const servicio = require('../services/telefono.service');
const { asyncHandler } = require('../utils/asyncHandler');

async function listar(req, res) {
  res.status(200).json(await servicio.listar());
}

async function listarPorUsuario(req, res) {
  res.status(200).json(await servicio.listarPorUsuario(req.params.usuarioId));
}

async function crear(req, res) {
  res.status(201).json(await servicio.crear(req.body || {}));
}

async function actualizar(req, res) {
  res.status(200).json(await servicio.actualizar(req.params.id, req.body || {}));
}

async function eliminar(req, res) {
  res.status(200).json(await servicio.eliminar(req.params.id));
}

module.exports = {
  listar: asyncHandler(listar),
  listarPorUsuario: asyncHandler(listarPorUsuario),
  crear: asyncHandler(crear),
  actualizar: asyncHandler(actualizar),
  eliminar: asyncHandler(eliminar)
};
