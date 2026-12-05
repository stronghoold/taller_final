'use strict';

const { obtenerPersonas } = require('./gestion.client');
const { crearPdf, fechaHoraGeneracion } = require('./pdf.generator');

/**
 * Patron Facade: un solo metodo generarReporte() consulta los datos por HTTPS,
 * los organiza y dibuja el PDF. El controlador no conoce esos pasos.
 */
async function generarReporte({ token, correo }) {
  const personas = await obtenerPersonas(token);
  return crearPdf({
    personas,
    correo,
    generadoEn: fechaHoraGeneracion()
  });
}

module.exports = { generarReporte };
