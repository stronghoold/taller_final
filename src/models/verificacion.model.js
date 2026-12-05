'use strict';

const db = require('../db');

/** Anula los codigos pendientes de una cuenta (al reenviar o crear uno nuevo). */
async function anularPendientes(cuentaId) {
  await db.query(
    'UPDATE authentication.verificacion SET usado = TRUE WHERE cuenta_id = $1 AND usado = FALSE',
    [cuentaId]
  );
}

async function crear({ cuentaId, codigoHash, minutos }) {
  await anularPendientes(cuentaId);
  const { rows } = await db.query(
    `INSERT INTO authentication.verificacion (cuenta_id, codigo_hash, expira_en)
     VALUES ($1, $2, NOW() + ($3 || ' minutes')::interval)
     RETURNING id`,
    [cuentaId, codigoHash, String(minutos)]
  );
  return rows[0].id;
}

/** Ultimo codigo sin usar de la cuenta (puede estar vencido). */
async function buscarPendiente(cuentaId) {
  const { rows } = await db.query(
    `SELECT id, codigo_hash, expira_en, intentos, usado,
            (expira_en <= NOW()) AS vencido
     FROM authentication.verificacion
     WHERE cuenta_id = $1 AND usado = FALSE
     ORDER BY id DESC
     LIMIT 1`,
    [cuentaId]
  );
  return rows[0] || null;
}

async function registrarIntento(id) {
  const { rows } = await db.query(
    'UPDATE authentication.verificacion SET intentos = intentos + 1 WHERE id = $1 RETURNING intentos',
    [id]
  );
  return rows[0] ? rows[0].intentos : 0;
}

async function marcarUsado(id) {
  await db.query('UPDATE authentication.verificacion SET usado = TRUE WHERE id = $1', [id]);
}

module.exports = { crear, buscarPendiente, registrarIntento, marcarUsado, anularPendientes };
