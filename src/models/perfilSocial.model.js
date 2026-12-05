'use strict';

const db = require('../db');
const { PerfilSocial } = require('./entidades');

const CONSULTA = `SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS red_social
  FROM personal_management.perfil_social p
  JOIN personal_management.red_social r ON r.id = p.red_social_id
  JOIN personal_management.usuario u ON u.id = p.usuario_id`;

function aPerfil(fila) {
  if (!fila) return null;
  return new PerfilSocial({
    redSocialId: fila.red_social_id,
    usuarioId: fila.usuario_id,
    urlPerfil: fila.url_perfil,
    redSocial: fila.red_social
  });
}

async function listar() {
  const { rows } = await db.query(`${CONSULTA} WHERE u.estado = 1 ORDER BY p.usuario_id, r.nombre`);
  return rows.map(aPerfil);
}

async function listarPorUsuario(usuarioId) {
  const { rows } = await db.query(
    `${CONSULTA} WHERE p.usuario_id = $1 AND u.estado = 1 ORDER BY r.nombre`,
    [usuarioId]
  );
  return rows.map(aPerfil);
}

async function buscar(redSocialId, usuarioId) {
  const { rows } = await db.query(
    `${CONSULTA} WHERE p.red_social_id = $1 AND p.usuario_id = $2`,
    [redSocialId, usuarioId]
  );
  return aPerfil(rows[0]);
}

async function crear({ redSocialId, usuarioId, urlPerfil }) {
  await db.query(
    `INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
     VALUES ($1, $2, $3)`,
    [redSocialId, usuarioId, urlPerfil]
  );
  return buscar(redSocialId, usuarioId);
}

async function actualizar({ redSocialId, usuarioId, urlPerfil }) {
  const { rows } = await db.query(
    `UPDATE personal_management.perfil_social
     SET url_perfil = $1
     WHERE red_social_id = $2 AND usuario_id = $3
     RETURNING red_social_id`,
    [urlPerfil, redSocialId, usuarioId]
  );
  return rows.length > 0 ? buscar(redSocialId, usuarioId) : null;
}

async function eliminar(redSocialId, usuarioId) {
  const { rows } = await db.query(
    `DELETE FROM personal_management.perfil_social
     WHERE red_social_id = $1 AND usuario_id = $2
     RETURNING red_social_id`,
    [redSocialId, usuarioId]
  );
  return rows.length > 0;
}

module.exports = { listar, listarPorUsuario, buscar, crear, actualizar, eliminar };
