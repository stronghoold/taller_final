'use strict';

const emailjs = require('@emailjs/nodejs');
const { config } = require('../config');
const eventBus = require('../patterns/eventBus');

/** Envia el codigo de verificacion con EmailJS desde el backend. */
async function enviarVerificacion({ cuenta, codigo, enlace }) {
  const { serviceId, templateId, publicKey, privateKey } = config.emailjs;

  if (!serviceId || !templateId || !publicKey) {
    // En local, sin credenciales, el codigo se muestra en consola para poder probar.
    console.log(`[correo] EmailJS sin configurar. Codigo para ${cuenta.correo}: ${codigo}`);
    return { enviado: false, motivo: 'EmailJS no esta configurado en el servidor.' };
  }

  await emailjs.send(
    serviceId,
    templateId,
    {
      to_email: cuenta.correo,
      to_name: cuenta.nombre,
      nombre: cuenta.nombre,
      codigo,
      enlace,
      expira: '15 minutos'
    },
    { publicKey, privateKey }
  );

  return { enviado: true };
}

/** Suscriptor (Observer) del evento que dispara el registro de una cuenta. */
function iniciarCorreo() {
  eventBus.suscribir('cuenta:registrada', async (datos) => {
    try {
      return await enviarVerificacion(datos);
    } catch (error) {
      // Un fallo de EmailJS se informa, pero no detiene el registro.
      console.error('[correo] No se pudo enviar la verificacion:', error.message);
      return { enviado: false, motivo: 'No se pudo enviar el correo de verificacion.' };
    }
  });
}

module.exports = { iniciarCorreo, enviarVerificacion };
