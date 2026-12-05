'use strict';

const db = require('../db');
const { Cuenta } = require('./Cuenta');

const CAMPOS = 'id, correo, nombre, password_hash, verificado, proveedor';

function aCuenta(fila) {
  if (!fila) return null;
  return new Cuenta({
    id: fila.id,
    correo: fila.correo,
    nombre: fila.nombre,
    passwordHash: fila.password_hash,
    verificado: fila.verificado,
    proveedor: fila.proveedor
  });
}

async function buscarPorCorreo(correo) {
  const { rows } = await db.query(
    `SELECT ${CAMPOS} FROM authentication.cuenta WHERE correo = $1`,
    [correo]
  );
  return aCuenta(rows[0]);
}

async function buscarPorId(id) {
  const { rows } = await db.query(
    `SELECT ${CAMPOS} FROM authentication.cuenta WHERE id = $1`,
    [id]
  );
  return aCuenta(rows[0]);
}

async function crear({ correo, nombre, passwordHash = null, verificado = false, proveedor = 'correo' }) {
  const { rows } = await db.query(
    `INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificado, proveedor)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${CAMPOS}`,
    [correo, nombre, passwordHash, verificado, proveedor]
  );
  return aCuenta(rows[0]);
}

async function marcarVerificada(id) {
  await db.query('UPDATE authentication.cuenta SET verificado = TRUE WHERE id = $1', [id]);
}

/** Deja la cuenta sin contrasena (cuando el correo lo demuestra un proveedor OAuth). */
async function anularPassword(id) {
  await db.query(
    'UPDATE authentication.cuenta SET password_hash = NULL, verificado = TRUE WHERE id = $1',
    [id]
  );
}

async function cambiarNombre(id, nombre) {
  await db.query('UPDATE authentication.cuenta SET nombre = $1 WHERE id = $2', [nombre, id]);
}

module.exports = {
  buscarPorCorreo,
  buscarPorId,
  crear,
  marcarVerificada,
  anularPassword,
  cambiarNombre
};
