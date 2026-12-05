'use strict';

const { Router } = require('express');
const controlador = require('../controllers/auth.controller');
const { exigirToken } = require('../middleware/auth.middleware');

const router = Router();

router.post('/registro', controlador.registro);
router.post('/verificar', controlador.verificarPost);
router.get('/verificar', controlador.verificarGet);
router.post('/reenviar-verificacion', controlador.reenviar);
router.post('/login', controlador.login);
router.post('/oauth/token', controlador.canjearCodigo);
router.get('/oauth/resultado', controlador.resultadoOauth);
router.get('/perfil', exigirToken, controlador.perfil);

for (const proveedor of ['google', 'facebook']) {
  const fijarProveedor = (req, res, next) => {
    req.params.proveedor = proveedor;
    next();
  };
  router.get(`/${proveedor}`, fijarProveedor, controlador.iniciarOauth);
  router.get(`/${proveedor}/callback`, fijarProveedor, controlador.callbackOauth);
}

module.exports = router;
