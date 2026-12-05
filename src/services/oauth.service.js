'use strict';

const { config } = require('../config');
const { ApiError } = require('../errors/ApiError');
const { crearEstrategiaOAuth } = require('../strategies/estrategia.factory');
const { Cuenta } = require('../models/Cuenta');
const cuentaModel = require('../models/cuenta.model');
const oauthModel = require('../models/oauth.model');
const { generarState, generarCodigoOAuth, hashearCodigo } = require('../utils/seguridad');
const { texto } = require('../utils/validaciones');
const { tokenDe } = require('./auth.service');

function aCuenta(fila) {
  return new Cuenta({
    id: fila.id,
    correo: fila.correo,
    nombre: fila.nombre,
    passwordHash: fila.password_hash,
    verificado: fila.verificado,
    proveedor: fila.proveedor
  });
}

async function iniciar(proveedor) {
  const estrategia = crearEstrategiaOAuth(proveedor);
  const state = generarState();
  await oauthModel.guardarState({ state, proveedor: estrategia.proveedor });
  return { url: estrategia.urlAutorizacion(state) };
}

/** Resuelve la cuenta: identidad existente, correo existente (vincula) o cuenta nueva. */
async function resolverCuenta(estrategia, perfil) {
  const identidad = await oauthModel.buscarIdentidad({
    proveedor: estrategia.proveedor,
    proveedorId: perfil.proveedorId
  });
  if (identidad) return aCuenta(identidad);

  let cuenta = await cuentaModel.buscarPorCorreo(perfil.correo);

  if (cuenta) {
    // Una sola cuenta por correo: se vincula la identidad.
    if (!cuenta.verificado) {
      // El proveedor demostro el correo; se anula la contrasena para que nadie
      // se apropie de una cuenta ajena sin verificar.
      await cuentaModel.anularPassword(cuenta.id);
    }
  } else {
    cuenta = await cuentaModel.crear({
      correo: perfil.correo,
      nombre: perfil.nombre,
      passwordHash: null,
      verificado: true,
      proveedor: estrategia.proveedor
    });
  }

  await oauthModel.vincular({
    cuentaId: cuenta.id,
    proveedor: estrategia.proveedor,
    proveedorId: perfil.proveedorId
  });

  const actualizada = await cuentaModel.buscarPorId(cuenta.id);
  return actualizada || cuenta;
}

async function callback(proveedor, consulta) {
  const estrategia = crearEstrategiaOAuth(proveedor);

  if (consulta.error) {
    const motivo = consulta.error_description || 'El usuario cancelo el ingreso.';
    throw new ApiError(400, `No se completo el ingreso con ${estrategia.nombreVisible}: ${motivo}`);
  }

  const code = texto(consulta.code);
  const state = texto(consulta.state);
  if (!code || !state) {
    throw new ApiError(400, `Falta el codigo o el parametro state del ingreso con ${estrategia.nombreVisible}.`);
  }

  const stateValido = await oauthModel.consumirState({
    state,
    proveedor: estrategia.proveedor
  });
  if (!stateValido) {
    throw new ApiError(400, 'El parametro state no es valido, ya se uso o vencio.');
  }

  const accessToken = await estrategia.intercambiarCodigo(code);
  const perfil = await estrategia.obtenerPerfil(accessToken);
  const cuenta = await resolverCuenta(estrategia, perfil);

  // Codigo de un solo uso que el cliente canjea por el JWT (el JWT nunca va en la URL).
  const codigo = generarCodigoOAuth();
  await oauthModel.crearCodigo({ codigoHash: hashearCodigo(codigo), cuentaId: cuenta.id });

  const separador = config.appRedirectUrl.includes('?') ? '&' : '?';
  return {
    codigo,
    redireccion: `${config.appRedirectUrl}${separador}codigo=${encodeURIComponent(codigo)}`
  };
}

async function canjear({ codigo }) {
  const valor = texto(codigo);
  if (!valor) throw new ApiError(400, 'El campo codigo es obligatorio.');

  const cuentaId = await oauthModel.consumirCodigo(hashearCodigo(valor));
  if (!cuentaId) {
    throw new ApiError(401, 'El codigo es invalido, ya se uso o vencio.');
  }

  const cuenta = await cuentaModel.buscarPorId(cuentaId);
  if (!cuenta) throw new ApiError(401, 'El codigo es invalido, ya se uso o vencio.');

  return tokenDe(cuenta);
}

module.exports = { iniciar, callback, canjear };
