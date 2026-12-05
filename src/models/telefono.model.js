'use strict';

const db = require('../db');
const { Telefono } = require('./entidades');

const CAMPOS = 'id, numero, tipo, activo, usuario_id';
const VISIBLE = 't.id, t.numero, t.tipo, t.activo, t.usuario_id';

function aTelefono(fila) {
  if (!fila) return null;
  return new Telefono({
    id: fila.id,
    numero: fila.numero,
    tipo: fila.tipo,
    activo: fila.activo,
    usuarioId: fila.usuario_id
  });
}

async function listar() {
  const { rows } = await db.query(
    `SELECT ${VISIBLE}
     FROM personal_management.telefono t
     JOIN personal_management.usuario u ON u.id = t.usuario_id
     WHERE u.estado = 1
     ORDER BY t.usuario_id, t.id`
  );
  return rows.map(aTelefono);
}

async function listarPorUsuario(usuarioId) {
  const { rows } = await db.query(
    `SELECT ${VISIBLE}
     FROM personal_management.telefono t
     JOIN personal_management.usuario u ON u.id = t.usuario_id
     WHERE t.usuario_id = $1 AND u.estado = 1
     ORDER BY t.id`,
    [usuarioId]
  );
  return rows.map(aTelefono);
}

async function buscarPorId(id) {
  const { rows } = await db.query(
    `SELECT ${CAMPOS} FROM personal_management.telefono WHERE id = $1`,
    [id]
  );
  return aTelefono(rows[0]);
}

async function crear({ numero, tipo, activo, usuarioId }) {
  const { rows } = await db.query(
    `INSERT INTO personal_management.telefono (numero, tipo, activo, usuario_id)
     VALUES ($1, $2, $3, $4)
     RETURNING ${CAMPOS}`,
    [numero, tipo, activo, usuarioId]
  );
  return aTelefono(rows[0]);
}

async function actualizar(id, { numero, tipo, activo, usuarioId }) {
  const { rows } = await db.query(
    `UPDATE personal_management.telefono
     SET numero = $1, tipo = $2, activo = $3, usuario_id = $4
     WHERE id = $5
     RETURNING ${CAMPOS}`,
    [numero, tipo, activo, usuarioId, id]
  );
  return aTelefono(rows[0]);
}

async function eliminar(id) {
  const { rows } = await db.query(
    'DELETE FROM personal_management.telefono WHERE id = $1 RETURNING id',
    [id]
  );
  return rows.length > 0;
}

module.exports = { listar, listarPorUsuario, buscarPorId, crear, actualizar, eliminar };
