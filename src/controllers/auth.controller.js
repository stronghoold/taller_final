'use strict';

const { config } = require('../config');
const authService = require('../services/auth.service');
const oauthService = require('../services/oauth.service');
const { asyncHandler } = require('../utils/asyncHandler');

const ESTILOS = `
  body { font-family: system-ui, sans-serif; background:#0f172a; color:#e2e8f0;
         display:flex; min-height:100vh; align-items:center; justify-content:center; margin:0; }
  main { background:#1e293b; padding:32px; border-radius:12px; max-width:640px; width:90%; }
  h1 { font-size:20px; margin-top:0; }
  code { display:block; word-break:break-all; background:#0f172a; padding:12px;
         border-radius:8px; color:#7dd3fc; margin:12px 0; }
  a, button { color:#7dd3fc; }
  .error { color:#fca5a5; }
  pre { white-space:pre-wrap; word-break:break-all; background:#0f172a; padding:12px; border-radius:8px; }
`;

function pagina(titulo, contenido) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${titulo}</title><style>${ESTILOS}</style></head>
  <body><main>${contenido}</main></body></html>`;
}

async function registro(req, res) {
  const resultado = await authService.registrar(req.body || {});
  res.status(201).json(resultado);
}

async function verificarPost(req, res) {
  const resultado = await authService.verificar(req.body || {});
  res.status(200).json(resultado);
}

async function verificarGet(req, res) {
  const resultado = await authService.verificar({
    correo: req.query.correo,
    codigo: req.query.codigo
  });
  res.status(200).type('html').send(
    pagina('Correo verificado', `<h1>Correo verificado</h1><p>${resultado.mensaje}</p>
      <p>Ya puede cerrar esta ventana e iniciar sesion desde la aplicacion.</p>`)
  );
}

async function reenviar(req, res) {
  const resultado = await authService.reenviarVerificacion(req.body || {});
  res.status(200).json(resultado);
}

async function login(req, res) {
  const resultado = await authService.login(req.body || {});
  res.status(200).json(resultado);
}

async function perfil(req, res) {
  const resultado = await authService.perfil(req.usuario);
  res.status(200).json(resultado);
}

async function iniciarOauth(req, res) {
  const { url } = await oauthService.iniciar(req.params.proveedor);
  res.redirect(url);
}

function redirigirConError(res, mensaje) {
  const separador = config.appRedirectUrl.includes('?') ? '&' : '?';
  res.redirect(`${config.appRedirectUrl}${separador}error=${encodeURIComponent(mensaje)}`);
}

async function callbackOauth(req, res) {
  try {
    const { redireccion } = await oauthService.callback(req.params.proveedor, req.query);
    res.redirect(redireccion);
  } catch (error) {
    if (error.name === 'ApiError') {
      return redirigirConError(res, error.message);
    }
    throw error;
  }
}

async function canjearCodigo(req, res) {
  const resultado = await oauthService.canjear(req.body || {});
  res.status(200).json(resultado);
}

/** Pagina de prueba: muestra el codigo (o el error) recibido del callback OAuth. */
function resultadoOauth(req, res) {
  const codigo = req.query.codigo;
  const error = req.query.error;

  if (error) {
    return res.status(400).type('html').send(
      pagina('Ingreso no completado', `<h1 class="error">Ingreso no completado</h1>
        <p>${String(error)}</p><p>Vuelva a intentarlo desde la aplicacion.</p>`)
    );
  }

  if (!codigo) {
    return res.status(400).type('html').send(
      pagina('Sin codigo', `<h1 class="error">No se recibio ningun codigo</h1>
        <p>Abra esta pagina desde el enlace que devuelve Google o Facebook.</p>`)
    );
  }

  res.status(200).type('html').send(
    pagina('Codigo OAuth recibido', `<h1>Codigo OAuth recibido</h1>
      <p>El cliente debe canjear este codigo de un solo uso por el JWT:</p>
      <code id="codigo">${codigo}</code>
      <button id="canjear">Canjear por el token</button>
      <pre id="salida"></pre>
      <script>
        document.getElementById('canjear').addEventListener('click', async () => {
          const salida = document.getElementById('salida');
          salida.textContent = 'Consultando...';
          try {
            const respuesta = await fetch('/api/auth/oauth/token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ codigo: document.getElementById('codigo').textContent })
            });
            const datos = await respuesta.json();
            salida.textContent = JSON.stringify(datos, null, 2);
          } catch (e) {
            salida.textContent = 'Error: ' + e.message;
          }
        });
      </script>`)
  );
}

module.exports = {
  registro: asyncHandler(registro),
  verificarPost: asyncHandler(verificarPost),
  verificarGet: asyncHandler(verificarGet),
  reenviar: asyncHandler(reenviar),
  login: asyncHandler(login),
  perfil: asyncHandler(perfil),
  iniciarOauth: asyncHandler(iniciarOauth),
  callbackOauth: asyncHandler(callbackOauth),
  canjearCodigo: asyncHandler(canjearCodigo),
  resultadoOauth
};
