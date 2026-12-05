'use strict';

const db = require('../db');
const { Usuario } = require('./entidades');

// La edad se calcula en el servidor a partir de la fecha de nacimiento.
const CAMPOS = `id, nombre,
  to_char(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
  ciudad, estado,
  EXTRACT(YEAR FROM AGE(CURRENT_DATE, fecha_nacimiento))::int AS edad`;

function aUsuario(fila) {
  if (!fila) return null;
  return new Usuario({
    id: fila.id,
    nombre: fila.nombre,
    fechaNacimiento: fila.fecha_nacimiento,
    ciudad: fila.ciudad,
    estado: fila.estado,
    edad: fila.edad
  });
}

/** Solo personas activas (estado = 1). */
async function listarActivas() {
  const { rows } = await db.query(
    `SELECT ${CAMPOS} FROM personal_management.usuario WHERE estado = 1 ORDER BY id`
  );
  return rows.map(aUsuario);
}

async function buscarActiva(id) {
  const { rows } = await db.query(
    `SELECT ${CAMPOS} FROM personal_management.usuario WHERE id = $1 AND estado = 1`,
    [id]
  );
  return aUsuario(rows[0]);
}

async function crear({ nombre, fechaNacimiento, ciudad }) {
  const { rows } = await db.query(
    `INSERT INTO personal_management.usuario (nombre, fecha_nacimiento, ciudad)
     VALUES ($1, $2, $3)
     RETURNING ${CAMPOS}`,
    [nombre, fechaNacimiento, ciudad]
  );
  return aUsuario(rows[0]);
}

async function actualizar(id, { nombre, fechaNacimiento, ciudad }) {
  const { rows } = await db.query(
    `UPDATE personal_management.usuario
     SET nombre = $1, fecha_nacimiento = $2, ciudad = $3
     WHERE id = $4 AND estado = 1
     RETURNING ${CAMPOS}`,
    [nombre, fechaNacimiento, ciudad, id]
  );
  return aUsuario(rows[0]);
}

/** Borrado logico: la persona deja de aparecer en los listados. */
async function eliminarLogico(id) {
  const { rows } = await db.query(
    'UPDATE personal_management.usuario SET estado = 0 WHERE id = $1 AND estado = 1 RETURNING id',
    [id]
  );
  return rows.length > 0;
}

module.exports = { listarActivas, buscarActiva, crear, actualizar, eliminarLogico };
