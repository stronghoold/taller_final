'use strict';

const PDFDocument = require('pdfkit');

const AZUL = '#1f3864';
const GRIS = '#555555';
const NEGRO = '#1a1a1a';
const LINEA = '#c9d3e3';
const MARGEN = 50;
const ALTO_PIE = 34;

function fechaLegible(iso) {
  if (!iso) return 'Sin dato';
  const [anio, mes, dia] = String(iso).split('-');
  if (!anio || !mes || !dia) return String(iso);
  return `${dia}/${mes}/${anio}`;
}

/** Texto con la fecha y hora actuales en hora de Colombia. */
function fechaHoraGeneracion() {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Bogota'
  }).format(new Date());
}

/**
 * Construye el PDF en memoria (sin guardar archivos en el servidor) y devuelve
 * un Buffer. Controla la paginacion y reserva espacio para el pie de pagina.
 */
function crearPdf({ personas, correo, generadoEn }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: MARGEN,
      bufferPages: true,
      info: {
        Title: 'Reporte de personal',
        Author: 'srv-reportes',
        Subject: 'Listado del personal activo'
      }
    });

    const partes = [];
    doc.on('data', (parte) => partes.push(parte));
    doc.on('end', () => resolve(Buffer.concat(partes)));
    doc.on('error', reject);

    const izquierda = MARGEN;
    const ancho = doc.page.width - MARGEN * 2;
    const limiteInferior = () => doc.page.height - MARGEN - ALTO_PIE;
    let y = MARGEN;

    function salto(alto) {
      if (y + alto > limiteInferior()) {
        doc.addPage();
        y = MARGEN;
      }
    }

    function medir(texto, fuente, tamano, anchoTexto = ancho) {
      doc.font(fuente).fontSize(tamano);
      return doc.heightOfString(texto, { width: anchoTexto, lineGap: 1 });
    }

    function escribir(texto, fuente, tamano, color, sangria = 0) {
      doc.font(fuente).fontSize(tamano).fillColor(color);
      doc.text(texto, izquierda + sangria, y, { width: ancho - sangria, lineGap: 1 });
      y = doc.y;
    }

    // --- Encabezado ---
    doc.font('Helvetica-Bold').fontSize(21).fillColor(AZUL);
    doc.text('Reporte de personal', izquierda, y, { width: ancho });
    y = doc.y + 4;

    escribir('Listado del personal activo con sus teléfonos y perfiles sociales', 'Helvetica', 10.5, GRIS);
    y += 4;
    escribir(`Fecha y hora de generación: ${generadoEn}`, 'Helvetica', 9.5, GRIS);
    escribir(`Solicitado por: ${correo}`, 'Helvetica', 9.5, GRIS);
    escribir(`Total de personas activas: ${personas.length}`, 'Helvetica-Bold', 9.5, NEGRO);

    y += 10;
    doc.moveTo(izquierda, y).lineTo(izquierda + ancho, y).strokeColor(AZUL).lineWidth(1.2).stroke();
    y += 16;

    if (personas.length === 0) {
      escribir('No hay personas activas registradas en este momento.', 'Helvetica', 12, NEGRO);
    }

    // --- Una seccion por persona ---
    personas.forEach((persona, indice) => {
      const telefonos = Array.isArray(persona.telefonos) ? persona.telefonos : [];
      const perfiles = Array.isArray(persona.perfilesSociales) ? persona.perfilesSociales : [];

      const nombre = `${indice + 1}. ${persona.nombre}`;
      const resumen = `Fecha de nacimiento: ${fechaLegible(persona.fechaNacimiento)}   |   `
        + `Edad: ${persona.edad} años   |   Ciudad: ${persona.ciudad}`;

      const lineasTelefono = telefonos.length > 0
        ? telefonos.map((t) => `- ${t.numero}  |  ${t.tipo}  |  ${t.activo ? 'Activo' : 'Inactivo'}`)
        : ['Sin registros'];

      const lineasPerfil = perfiles.length > 0
        ? perfiles.map((p) => `- ${p.redSocial || 'Red social'}  |  ${p.urlPerfil}`)
        : ['Sin registros'];

      // Se calcula el alto del bloque completo para no partirlo entre paginas.
      const altoBloque = 10
        + medir(nombre, 'Helvetica-Bold', 12)
        + 3
        + medir(resumen, 'Helvetica', 9.5)
        + 5
        + medir('Teléfonos', 'Helvetica-Bold', 9.5)
        + 2
        + lineasTelefono.reduce((total, linea) => total + medir(linea, 'Helvetica', 9.5, ancho - 14), 0)
        + 5
        + medir('Perfiles sociales', 'Helvetica-Bold', 9.5)
        + 2
        + lineasPerfil.reduce((total, linea) => total + medir(linea, 'Helvetica', 9.5, ancho - 14), 0)
        + 14;

      salto(altoBloque);

      escribir(nombre, 'Helvetica-Bold', 12, NEGRO);
      y += 3;
      escribir(resumen, 'Helvetica', 9.5, GRIS);
      y += 5;

      escribir('Teléfonos', 'Helvetica-Bold', 9.5, AZUL);
      y += 2;
      for (const linea of lineasTelefono) {
        escribir(linea, 'Helvetica', 9.5, NEGRO, 14);
        y += 1;
      }

      y += 5;
      escribir('Perfiles sociales', 'Helvetica-Bold', 9.5, AZUL);
      y += 2;
      for (const linea of lineasPerfil) {
        escribir(linea, 'Helvetica', 9.5, NEGRO, 14);
        y += 1;
      }

      y += 8;
      doc.moveTo(izquierda, y).lineTo(izquierda + ancho, y).strokeColor(LINEA).lineWidth(0.7).stroke();
      y += 12;
    });

    // --- Pie de pagina con "Pagina X de Y" ---
    const rango = doc.bufferedPageRange();
    const totalPaginas = rango.count;
    const margenInferiorOriginal = doc.page.margins.bottom;

    for (let i = 0; i < totalPaginas; i += 1) {
      doc.switchToPage(rango.start + i);
      doc.page.margins.bottom = 0;
      doc.font('Helvetica').fontSize(8.5).fillColor(GRIS);
      doc.text(
        `Página ${i + 1} de ${totalPaginas}`,
        izquierda,
        doc.page.height - 32,
        { width: ancho, align: 'center', lineBreak: false }
      );
      doc.page.margins.bottom = margenInferiorOriginal;
    }

    doc.end();
  });
}

module.exports = { crearPdf, fechaHoraGeneracion };
