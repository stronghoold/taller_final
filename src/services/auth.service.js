'use strict';

const jwt = require('jsonwebtoken');
const { config } = require('../config');
const { ApiError } = require('../errors/ApiError');
const cuentaModel = require('../models/cuenta.model');
const verificacionModel = require('../models/verificacion.model');
const eventBus = require('../patterns/eventBus');
const {
  hashearPassword,
  verificarPassword,
  hashearCodigo,
  generarCodigoVerificacion,
  firmarToken
} = require('../utils/seguridad');
const {
  texto,
  validarCorreo,
  validarPassword,
  validarNombre,
  validarCodigo,
  lanzarSiHayErrores
} = require('../utils/validaciones');

const MINUTOS_VERIFICACION = 15;
const MAX_INTENTOS = 5;

function tokenDe(cuenta) {
  const token = firmarToken(cuenta);
  const { exp } = jwt.decode(token);
  return {
    token,
    tipo: 'Bearer',
    expiraEn: new Date(exp * 1000).toISOString(),
    cuenta: cuenta.toJSON()
  };
}

function enlaceVerificacion(correo, codigo) {
  const parametros = new URLSearchParams({ correo, codigo });
  return `${config.urlPublica}/api/auth/verificar?${parametros.toString()}`;
}

async function crearCodigoYEnviar(cuenta) {
  const codigo = generarCodigoVerificacion();
  await verificacionModel.crear({
    cuentaId: cuenta.id,
    codigoHash: hashearCodigo(codigo),
    minutos: MINUTOS_VERIFICACION
  });

  // Observer: el evento dispara el envio del correo (suscriptor en email.service).
  const resultados = await eventBus.publicar('cuenta:registrada', {
    cuenta,
    codigo,
    enlace: enlaceVerificacion(cuenta.correo, codigo)
  });

  const envio = resultados[0] || { enviado: false, motivo: 'No hay servicio de correo registrado.' };
  return {
    enviado: Boolean(envio.enviado),
    aviso: envio.enviado ? null : envio.motivo
  };
}

async function registrar({ correo, password, nombre }) {
  const detalles = [];
  const correoLimpio = validarCorreo(correo, detalles);
  const passwordValida = validarPassword(password, detalles);
  const nombreLimpio = validarNombre(nombre, detalles);
  lanzarSiHayErrores(detalles);

  const existente = await cuentaModel.buscarPorCorreo(correoLimpio);
  if (existente) throw new ApiError(409, 'El correo ya esta registrado.');

  const passwordHash = await hashearPassword(passwordValida);
  const cuenta = await cuentaModel.crear({
    correo: correoLimpio,
    nombre: nombreLimpio,
    passwordHash,
    verificado: false,
    proveedor: 'correo'
  });

  const envio = await crearCodigoYEnviar(cuenta);

  return {
    mensaje: 'Cuenta creada. Revise su correo para verificar la cuenta.',
    correo: cuenta.correo,
    correoEnviado: envio.enviado,
    aviso: envio.aviso
  };
}

async function verificar({ correo, codigo }) {
  const detalles = [];
  const correoLimpio = validarCorreo(correo, detalles);
  const codigoLimpio = validarCodigo(codigo, detalles);
  lanzarSiHayErrores(detalles);

  const cuenta = await cuentaModel.buscarPorCorreo(correoLimpio);
  if (!cuenta) throw new ApiError(400, 'El codigo es invalido o vencio.');

  const pendiente = await verificacionModel.buscarPendiente(cuenta.id);
  if (!pendiente) throw new ApiError(400, 'No hay un codigo pendiente. Solicite el reenvio.');
  if (pendiente.vencido) {
    await verificacionModel.marcarUsado(pendiente.id);
    throw new ApiError(400, 'El codigo vencio. Solicite el reenvio.');
  }
  if (pendiente.intentos >= MAX_INTENTOS) {
    await verificacionModel.marcarUsado(pendiente.id);
    throw new ApiError(400, 'El codigo fue bloqueado por demasiados intentos. Solicite el reenvio.');
  }

  if (pendiente.codigo_hash !== hashearCodigo(codigoLimpio)) {
    const intentos = await verificacionModel.registrarIntento(pendiente.id);
    if (intentos >= MAX_INTENTOS) {
      await verificacionModel.marcarUsado(pendiente.id);
      throw new ApiError(400, 'El codigo fue bloqueado por demasiados intentos. Solicite el reenvio.');
    }
    throw new ApiError(400, `El codigo es incorrecto. Intentos restantes: ${MAX_INTENTOS - intentos}.`);
  }

  await verificacionModel.marcarUsado(pendiente.id);
  await cuentaModel.marcarVerificada(cuenta.id);

  return { mensaje: 'Correo verificado. Ya puede iniciar sesion.' };
}

async function reenviarVerificacion({ correo }) {
  const detalles = [];
  const correoLimpio = validarCorreo(correo, detalles);
  lanzarSiHayErrores(detalles);

  const cuenta = await cuentaModel.buscarPorCorreo(correoLimpio);
  if (!cuenta) {
    // No se revela si el correo existe.
    return { mensaje: 'Si el correo esta registrado, enviamos un nuevo codigo de verificacion.' };
  }
  if (cuenta.verificado) {
    return { mensaje: 'La cuenta ya esta verificada. Puede iniciar sesion.' };
  }

  const envio = await crearCodigoYEnviar(cuenta);
  return {
    mensaje: 'Se envio un nuevo codigo. El codigo anterior quedo anulado.',
    correoEnviado: envio.enviado,
    aviso: envio.aviso
  };
}

async function login({ correo, password }) {
  const detalles = [];
  const correoLimpio = validarCorreo(correo, detalles);
  const passwordValida = validarPassword(password, detalles);
  lanzarSiHayErrores(detalles);

  const cuenta = await cuentaModel.buscarPorCorreo(correoLimpio);
  // Mismo mensaje para correo inexistente y contrasena incorrecta.
  const credencialesInvalidas = new ApiError(401, 'Correo o contrasena incorrectos.');

  if (!cuenta || !cuenta.passwordHash) throw credencialesInvalidas;
  const coincide = await verificarPassword(passwordValida, cuenta.passwordHash);
  if (!coincide) throw credencialesInvalidas;

  if (!cuenta.verificado) {
    throw new ApiError(403, 'La cuenta no esta verificada. Revise su correo o solicite el reenvio.');
  }

  return tokenDe(cuenta);
}

async function perfil(usuarioToken) {
  const cuenta = await cuentaModel.buscarPorId(Number(usuarioToken.sub));
  if (!cuenta) throw new ApiError(404, 'La cuenta no existe.');
  return { cuenta: cuenta.toJSON() };
}

module.exports = {
  registrar,
  verificar,
  reenviarVerificacion,
  login,
  perfil,
  tokenDe,
  texto
};
