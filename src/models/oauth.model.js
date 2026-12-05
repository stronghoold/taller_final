'use strict';

const db = require('../db');

const MINUTOS_STATE = 10;
const MINUTOS_CODIGO = 5;

async function guardarState({ state, proveedor }) {
  await db.query(
    "DELETE FROM authentication.oauth_state WHERE expira_en <= NOW()"
  );
  await db.query(
    `INSERT INTO authentication.oauth_state (state, proveedor, expira_en)
     VALUES ($1, $2, NOW() + ($3 || ' minutes')::interval)`,
    [state, proveedor, String(MINUTOS_STATE)]
  );
}

/** Consume el state: solo se puede usar una vez y debe ser del mismo proveedor. */
async function consumirState({ state, proveedor }) {
  const { rows } = await db.query(
    `DELETE FROM authentication.oauth_state
     WHERE state = $1 AND proveedor = $2 AND expira_en > NOW()
     RETURNING state`,
    [state, proveedor]
  );
  return rows.length > 0;
}

async function buscarIdentidad({ proveedor, proveedorId }) {
  const { rows } = await db.query(
    `SELECT c.id, c.correo, c.nombre, c.password_hash, c.verificado, c.proveedor
     FROM authentication.identidad_oauth i
     JOIN authentication.cuenta c ON c.id = i.cuenta_id
     WHERE i.proveedor = $1 AND i.proveedor_id = $2`,
    [proveedor, proveedorId]
  );
  return rows[0] || null;
}

async function vincular({ cuentaId, proveedor, proveedorId }) {
  await db.query(
    `INSERT INTO authentication.identidad_oauth (cuenta_id, proveedor, proveedor_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (proveedor, proveedor_id) DO NOTHING`,
    [cuentaId, proveedor, proveedorId]
  );
}

async function crearCodigo({ codigoHash, cuentaId }) {
  await db.query(
    `DELETE FROM authentication.codigo_oauth WHERE expira_en <= NOW() OR usado = TRUE`
  );
  await db.query(
    `INSERT INTO authentication.codigo_oauth (codigo_hash, cuenta_id, expira_en)
     VALUES ($1, $2, NOW() + ($3 || ' minutes')::interval)`,
    [codigoHash, cuentaId, String(MINUTOS_CODIGO)]
  );
}

/** Devuelve la cuenta asociada si el codigo es valido; lo marca como usado. */
async function consumirCodigo(codigoHash) {
  const { rows } = await db.query(
    `UPDATE authentication.codigo_oauth
     SET usado = TRUE
     WHERE codigo_hash = $1 AND usado = FALSE AND expira_en > NOW()
     RETURNING cuenta_id`,
    [codigoHash]
  );
  return rows[0] ? rows[0].cuenta_id : null;
}

module.exports = {
  guardarState,
  consumirState,
  buscarIdentidad,
  vincular,
  crearCodigo,
  consumirCodigo
};
