'use strict';

const reporteFacade = require('../services/reporteFacade');
const { asyncHandler } = require('../utils/asyncHandler');

function fechaParaArchivo() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

async function personas(req, res) {
  const token = (req.headers.authorization || '').split(' ')[1];
  const correo = req.usuario.correo || 'sin correo';

  const pdf = await reporteFacade.generarReporte({ token, correo });
  const nombreArchivo = `reporte_personas_${fechaParaArchivo()}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
  res.setHeader('Content-Length', pdf.length);
  res.status(200).end(pdf);
}

module.exports = { personas: asyncHandler(personas) };
