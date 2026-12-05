'use strict';

const express = require('express');
const cors = require('cors');
const { config } = require('./config');
const rutasAuth = require('./routes/auth.routes');
const { noEncontrado, manejadorErrores } = require('./middleware/errorHandler');

const app = express();

const origenes = config.corsOrigen === '*'
  ? '*'
  : config.corsOrigen.split(',').map((origen) => origen.trim());

app.disable('x-powered-by');
app.use(cors({ origin: origenes }));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    servicio: 'srv-autenticacion',
    estado: 'activo',
    mensaje: 'Microservicio de autenticacion en funcionamiento.'
  });
});

app.use('/api/auth', rutasAuth);
app.use(noEncontrado);
app.use(manejadorErrores);

module.exports = { app };
