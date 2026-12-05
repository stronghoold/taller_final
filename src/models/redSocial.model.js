'use strict';

const db = require('../db');
const { RedSocial } = require('./entidades');

function aRedSocial(fila) {
  if (!fila) return null;
  return new RedSocial({ id: fila.id, nombre: fila.nombre });
}

async function listar() {
  const { rows } = await db.query(
    `SELECT r.id, r.nombre,
            (SELECT COUNT(*)::int FROM personal_management.perfil_social p
             WHERE p.red_social_id = r.id) AS perfiles
     FROM personal_management.red_social r
     ORDER BY r.id`
  );
  return rows.map((fila) => ({ ...aRedSocial(fila).toJSON(), perfiles: fila.perfiles }));
}

async function buscarPorId(id) {
  const { rows } = await db.query(
    'SELECT id, nombre FROM personal_management.red_social WHERE id = $1',
    [id]
  );
  return aRedSocial(rows[0]);
}

async function crear(nombre) {
  const { rows } = await db.query(
    'INSERT INTO personal_management.red_social (nombre) VALUES ($1) RETURNING id, nombre',
    [nombre]
  );
  return aRedSocial(rows[0]);
}

async function actualizar(id, nombre) {
  const { rows } = await db.query(
    'UPDATE personal_management.red_social SET nombre = $1 WHERE id = $2 RETURNING id, nombre',
    [nombre, id]
  );
  return aRedSocial(rows[0]);
}

async function eliminar(id) {
  const { rows } = await db.query(
    'DELETE FROM personal_management.red_social WHERE id = $1 RETURNING id',
    [id]
  );
  return rows.length > 0;
}

async function contarPerfiles(id) {
  const { rows } = await db.query(
    'SELECT COUNT(*)::int AS total FROM personal_management.perfil_social WHERE red_social_id = $1',
    [id]
  );
  return rows[0] ? rows[0].total : 0;
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar, contarPerfiles };
