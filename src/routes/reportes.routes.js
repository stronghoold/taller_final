'use strict';

const { Router } = require('express');
const controlador = require('../controllers/reporte.controller');
const { exigirToken } = require('../middleware/auth.middleware');

const router = Router();

// Protegido: sin token valido responde 401 en JSON.
router.get('/reportes/personas', exigirToken, controlador.personas);

module.exports = router;
