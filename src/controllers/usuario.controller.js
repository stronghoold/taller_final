'use strict';

const servicio = require('../services/usuario.service');
const { asyncHandler } = require('../utils/asyncHandler');

async function listar(req, res) {
  res.status(200).json(await servicio.listar());
}

async function detalleCompleto(req, res) {
  res.status(200).json(await servicio.detalleCompleto());
}

async function obtener(req, res) {
  res.status(200).json(await servicio.obtener(req.params.id));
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
  detalleCompleto: asyncHandler(detalleCompleto),
  obtener: asyncHandler(obtener),
  crear: asyncHandler(crear),
  actualizar: asyncHandler(actualizar),
  eliminar: asyncHandler(eliminar)
};
