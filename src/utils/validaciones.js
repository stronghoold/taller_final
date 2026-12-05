'use strict';

const { ApiError } = require('../errors/ApiError');

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarId(valor, campo, detalles) {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    detalles.push(`El campo ${campo} debe ser un entero positivo.`);
    return null;
  }
  return numero;
}

function validarTexto(valor, campo, maximo, detalles, obligatorio = true) {
  const limpio = texto(valor);
  if (!limpio) {
    if (obligatorio) detalles.push(`El campo ${campo} es obligatorio.`);
  } else if (limpio.length > maximo) {
    detalles.push(`El campo ${campo} no puede superar ${maximo} caracteres.`);
  }
  return limpio;
}

/** Fecha real en formato AAAA-MM-DD y no futura. */
function validarFechaNacimiento(valor, detalles) {
  const limpio = texto(valor);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(limpio)) {
    detalles.push('La fecha de nacimiento debe tener el formato AAAA-MM-DD.');
    return limpio;
  }
  const [anio, mes, dia] = limpio.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  const esReal = fecha.getUTCFullYear() === anio
    && fecha.getUTCMonth() === mes - 1
    && fecha.getUTCDate() === dia;
  if (!esReal) {
    detalles.push('La fecha de nacimiento no es una fecha real.');
    return limpio;
  }
  const hoy = new Date();
  const hoyUTC = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (fecha.getTime() > hoyUTC) {
    detalles.push('La fecha de nacimiento no puede ser futura.');
  }
  return limpio;
}

function validarTelefono(numero, detalles) {
  const limpio = texto(numero);
  if (!/^\+?\d{7,15}$/.test(limpio)) {
    detalles.push('El telefono debe tener entre 7 y 15 digitos (puede iniciar con +).');
  }
  return limpio;
}

function validarTipoTelefono(tipo, detalles) {
  const limpio = texto(tipo);
  if (!TIPOS_TELEFONO.includes(limpio)) {
    detalles.push(`El tipo de telefono debe ser uno de: ${TIPOS_TELEFONO.join(', ')}.`);
  }
  return limpio;
}

function validarUrl(valor, campo, detalles) {
  const limpio = texto(valor);
  if (!/^https?:\/\/\S+$/i.test(limpio)) {
    detalles.push(`El campo ${campo} debe empezar por http:// o https://.`);
  } else if (limpio.length > 255) {
    detalles.push(`El campo ${campo} no puede superar 255 caracteres.`);
  }
  return limpio;
}

function lanzarSiHayErrores(detalles) {
  if (detalles.length > 0) throw new ApiError(400, 'Datos invalidos', detalles);
}

module.exports = {
  TIPOS_TELEFONO,
  texto,
  validarId,
  validarTexto,
  validarFechaNacimiento,
  validarTelefono,
  validarTipoTelefono,
  validarUrl,
  lanzarSiHayErrores
};
