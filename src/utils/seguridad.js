'use strict';

const crypto = require('crypto');
const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const { config } = require('../config');

const scrypt = promisify(crypto.scrypt);

/** Hash de contrasena con scrypt y sal aleatoria. Formato: scrypt$sal$hash */
async function hashearPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const derivada = await scrypt(password, sal, 64);
  return `scrypt$${sal}$${derivada.toString('hex')}`;
}

async function verificarPassword(password, almacenado) {
  if (!almacenado || typeof almacenado !== 'string') return false;
  const [algoritmo, sal, hashHex] = almacenado.split('$');
  if (algoritmo !== 'scrypt' || !sal || !hashHex) return false;
  const esperado = Buffer.from(hashHex, 'hex');
  const derivada = await scrypt(password, sal, esperado.length);
  if (derivada.length !== esperado.length) return false;
  return crypto.timingSafeEqual(derivada, esperado);
}

/** Hash SHA-256 de los codigos de un solo uso (nunca se guardan en claro). */
function hashearCodigo(codigo) {
  return crypto.createHash('sha256').update(String(codigo)).digest('hex');
}

function generarCodigoVerificacion() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
}

function generarCodigoOAuth() {
  return crypto.randomBytes(32).toString('hex');
}

function generarState() {
  return crypto.randomBytes(24).toString('hex');
}

function firmarToken(cuenta) {
  return jwt.sign(
    { sub: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre },
    config.jwt.secreto,
    { expiresIn: config.jwt.expiracion, algorithm: 'HS256' }
  );
}

function verificarToken(token) {
  return jwt.verify(token, config.jwt.secreto, { algorithms: ['HS256'] });
}

module.exports = {
  hashearPassword,
  verificarPassword,
  hashearCodigo,
  generarCodigoVerificacion,
  generarCodigoOAuth,
  generarState,
  firmarToken,
  verificarToken
};
