'use strict';

const { Router } = require('express');
const usuarios = require('../controllers/usuario.controller');
const telefonos = require('../controllers/telefono.controller');
const redes = require('../controllers/redSocial.controller');
const perfiles = require('../controllers/perfilSocial.controller');
const { exigirToken } = require('../middleware/auth.middleware');

const router = Router();

// Todas las rutas de este servicio exigen un token valido.
router.use(exigirToken);

router.get('/usuarios', usuarios.listar);
router.get('/usuarios/detalle-completo', usuarios.detalleCompleto);
router.get('/usuarios/:id', usuarios.obtener);
router.post('/usuarios', usuarios.crear);
router.put('/usuarios/:id', usuarios.actualizar);
router.delete('/usuarios/:id', usuarios.eliminar);

router.get('/telefonos', telefonos.listar);
router.get('/telefonos/usuario/:usuarioId', telefonos.listarPorUsuario);
router.post('/telefonos', telefonos.crear);
router.put('/telefonos/:id', telefonos.actualizar);
router.delete('/telefonos/:id', telefonos.eliminar);

router.get('/redes-sociales', redes.listar);
router.post('/redes-sociales', redes.crear);
router.put('/redes-sociales/:id', redes.actualizar);
router.delete('/redes-sociales/:id', redes.eliminar);

router.get('/perfiles-sociales', perfiles.listar);
router.get('/perfiles-sociales/usuario/:usuarioId', perfiles.listarPorUsuario);
router.post('/perfiles-sociales', perfiles.crear);
router.put('/perfiles-sociales/:redSocialId/:usuarioId', perfiles.actualizar);
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', perfiles.eliminar);

module.exports = router;
