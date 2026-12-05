'use strict';

const fs = require('fs');
const path = require('path');
const { config } = require('./config');

/**
 * Singleton de conexion (patron Singleton).
 * - Con DATABASE_URL usa PostgreSQL de Supabase mediante el paquete `postgres`.
 * - Sin DATABASE_URL (solo en local) usa PGlite, un PostgreSQL embebido, para
 *   poder probar todo sin instalar nada.
 * Todas las consultas se envian con marcadores $1, $2, ... (SQL parametrizado).
 */
let consulta = null;
let cierre = null;
let inicializacion = null;

async function crearConexion() {
  if (config.databaseUrl) {
    const postgres = require('postgres');
    const sql = postgres(config.databaseUrl, {
      max: 5,
      idle_timeout: 20,
      prepare: false,
      ssl: 'require'
    });
    console.log('[db] Conectado a PostgreSQL (Supabase).');
    consulta = async (texto, parametros = []) => {
      const filas = await sql.unsafe(texto, parametros);
      return { rows: filas };
    };
    cierre = () => sql.end();
    return;
  }

  if (config.entorno === 'production') {
    throw new Error('DATABASE_URL es obligatorio en produccion');
  }

  const { PGlite } = require('@electric-sql/pglite');
  const directorio = process.env.PGLITE_DIR || path.join(__dirname, '..', '.pglite');
  const db = await PGlite.create(directorio);
  const esquema = fs.readFileSync(path.join(__dirname, '..', 'sql', 'schema.sql'), 'utf8');
  await db.exec(esquema);
  console.log(`[db] PostgreSQL local (PGlite) en ${directorio}`);
  consulta = (texto, parametros = []) => db.query(texto, parametros);
  cierre = () => db.close();
}

async function query(texto, parametros = []) {
  if (!inicializacion) inicializacion = crearConexion();
  await inicializacion;
  return consulta(texto, parametros);
}

async function cerrar() {
  if (cierre) await cierre();
}

module.exports = { query, cerrar };
