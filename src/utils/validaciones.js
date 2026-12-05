'use strict';

const { ApiError } = require('../errors/ApiError');

const CORREO = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
const CODIGO = /^\d{6}$/;

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarCorreo(correo, detalles) {
  const valor = texto(correo).toLowerCase();
  if (!valor) detalles.push('El campo correo es obligatorio.');
  else if (!CORREO.test(valor) || valor.length > 120) detalles.push('El correo no tiene un formato valido.');
  return valor;
}

function validarPassword(password, detalles) {
  if (typeof password !== 'string' || !password) {
    detalles.push('El campo password es obligatorio.');
  } else if (!PASSWORD.test(password)) {
    detalles.push('La contrasena debe tener minimo 8 caracteres, con mayuscula, minuscula y numero.');
  }
  return typeof password === 'string' ? password : '';
}

function validarNombre(nombre, detalles) {
  const valor = texto(nombre);
  if (!valor) detalles.push('El campo nombre es obligatorio.');
  else if (valor.length > 80) detalles.push('El nombre no puede superar 80 caracteres.');
  return valor;
}

function validarCodigo(codigo, detalles) {
  const valor = texto(codigo);
  if (!CODIGO.test(valor)) detalles.push('El codigo debe tener 6 digitos.');
  return valor;
}

function lanzarSiHayErrores(detalles) {
  if (detalles.length > 0) throw new ApiError(400, 'Datos invalidos', detalles);
}

module.exports = {
  texto,
  validarCorreo,
  validarPassword,
  validarNombre,
  validarCodigo,
  lanzarSiHayErrores
};
