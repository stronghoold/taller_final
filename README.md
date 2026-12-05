# Trabajo final · Backend con microservicios, OAuth 2.0 y reportes PDF

Backend de una aplicación de gestión de personal para consumir desde React Native.
Tres microservicios independientes en Node.js + Express, autenticación propia con JWT
(correo verificado por EmailJS, Google y Facebook), base de datos PostgreSQL en Supabase
y reporte en PDF generado con un paquete de npm (`pdfkit`).

**Fichas 3406204 y 3406211 · SENA · Node.js**

Repositorio: <https://github.com/stronghoold/taller_final>

---

## 1. Descripción

Los usuarios inician sesión con correo y contraseña (previa verificación del correo),
con Google o con Facebook. Cualquier cuenta con sesión válida puede administrar el
personal: personas, sus teléfonos, las redes sociales y los perfiles de cada persona.
El servicio de reportes entrega un PDF con todo el personal activo.

### Diagrama

```
                     App React Native / Postman
                                |
                                | HTTPS + Authorization: Bearer <JWT>
        +-----------------------+------------------------+
        |                       |                        |
        v                       v                        v
 srv-autenticacion        srv-gestion              srv-reportes
 (rama srv-autenticacion) (rama srv-gestion)      (rama srv-reportes)
 puerto 3001              puerto 3000              puerto 3002
 firma el JWT             verifica el JWT          verifica el JWT
        |                       |                        |
        |                       |  HTTPS + JWT           |
        |                       |<-----------------------+
        v                       v
 Supabase                 Supabase
 esquema authentication   esquema personal_management
        |
        +--> Google OAuth 2.0
        +--> Facebook OAuth 2.0
        +--> EmailJS (@emailjs/nodejs)
```

Los tres servicios comparten el mismo `JWT_SECRET`. Ninguno consulta las tablas de
otro: reportes pide los datos por HTTPS a gestión de personal.

### Estructura del repositorio

| Rama | Contenido | ¿Se despliega? |
| --- | --- | --- |
| `main` | README, scripts SQL (`parametrization/`), colección de Postman, evidencias y PDF de ejemplo (`docs/`) | No |
| `srv-autenticacion` | Solo el microservicio de autenticación (`package.json` en la raíz, `src/`, `sql/`) | Sí |
| `srv-gestion` | Solo el microservicio de gestión de personal | Sí |
| `srv-reportes` | Solo el microservicio de reportes | Sí |

Las ramas de servicio no se fusionan entre sí ni en `main`.

### Estado del despliegue

| Servicio | Rama | Plataforma | Dirección pública |
| --- | --- | --- | --- |
| Autenticación | `srv-autenticacion` | Render / Vercel | _pendiente de desplegar_ |
| Gestión de personal | `srv-gestion` | Render / Vercel | _pendiente de desplegar_ |
| Reportes | `srv-reportes` | Render / Vercel | _pendiente de desplegar_ |

> Después de desplegar, reemplace esta tabla y las variables de la colección de Postman
> por las direcciones reales.

---

## 2. Ejecutar todo en local

Requisitos: Node.js 20.12 o superior y Git. No hace falta instalar PostgreSQL: sin
`DATABASE_URL`, cada servicio usa **PGlite** (PostgreSQL embebido) y crea su base en
`.pglite/`. Ese modo es solo para desarrollo; en producción se usa Supabase.

Como cada servicio vive en su propia rama, se trabaja con tres copias (o tres
ventanas de terminal) usando `git worktree`:

```bash
git clone https://github.com/stronghoold/taller_final.git trabajo-final
cd trabajo-final

git worktree add ../srv-autenticacion srv-autenticacion
git worktree add ../srv-gestion srv-gestion
git worktree add ../srv-reportes srv-reportes

# 1) Autenticación (puerto 3001)
cd ../srv-autenticacion
npm install
cp .env.example .env
#   En .env: JWT_SECRET=una-clave-larga-y-aleatoria (el mismo en los tres servicios)
npm start

# 2) Gestión de personal (puerto 3000), en otra terminal
cd ../srv-gestion
npm install
cp .env.example .env      # mismo JWT_SECRET
npm start

# 3) Reportes (puerto 3002), en otra terminal
cd ../srv-reportes
npm install
cp .env.example .env      # mismo JWT_SECRET y GESTION_URL=http://localhost:3000
npm start
```

Compruebe que los tres están activos:

```bash
curl http://localhost:3001/
curl http://localhost:3000/
curl http://localhost:3002/
```

### Probar el flujo completo (sin configurar correo)

Si EmailJS no está configurado, el código de verificación se imprime en la consola
del servicio de autenticación (`[correo] ... Codigo para ...: 123456`). El flujo es:

```bash
# 1. Registro (201)
curl -X POST http://localhost:3001/api/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"correo":"prueba@example.com","password":"Clave1234","nombre":"Cuenta de prueba"}'

# 2. Copie el código de la consola de srv-autenticacion y verifique (200)
curl -X POST http://localhost:3001/api/auth/verificar \
  -H "Content-Type: application/json" \
  -d '{"correo":"prueba@example.com","codigo":"123456"}'

# 3. Login: devuelve el JWT (200)
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"prueba@example.com","password":"Clave1234"}'
```

Con el token en la variable `TOKEN`:

```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/usuarios
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/usuarios/detalle-completo
curl -H "Authorization: Bearer $TOKEN" -o reporte.pdf http://localhost:3002/api/reportes/personas
```

También puede usar la colección `postman/Trabajo_Final.postman_collection.json`:
las variables `authUrl`, `gestionUrl` y `reportesUrl` apuntan por defecto a localhost
y `token` se llena automáticamente al ejecutar Login.

### Datos de ejemplo

* En local: registre personas desde los endpoints (o use el ejemplo de la sección de
  Postman). El reporte funciona aunque no haya personas: genera un PDF que lo indica.
* En Supabase: ejecute `parametrization/03_datos_ejemplo.sql` (personas, teléfonos,
  redes y perfiles ficticios).

---

## 3. Variables de entorno

Cada rama trae su `.env.example` (sin secretos). Nunca suba `.env` al repositorio.

### srv-autenticacion

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `PORT` | `3001` | Puerto del servicio |
| `DATABASE_URL` | `postgresql://postgres.xxxx:...@aws-0-...pooler.supabase.com:5432/postgres` | Cadena del **pooler** de Supabase. Vacía = PGlite local |
| `JWT_SECRET` | clave larga | Firma y verificación del token (igual en los tres) |
| `JWT_EXPIRES_IN` | `1h` | Vencimiento del JWT |
| `PUBLIC_URL` | `https://srv-autenticacion.onrender.com` | Base del enlace de verificación del correo |
| `APP_REDIRECT_URL` | `https://.../api/auth/oauth/resultado` o `miapp://auth` | Destino del callback OAuth con el código de un solo uso |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | — | Credenciales de Google Cloud |
| `GOOGLE_REDIRECT_URI` | `https://.../api/auth/google/callback` | Debe coincidir con Google Cloud |
| `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` | — | Credenciales de Meta for Developers |
| `FACEBOOK_REDIRECT_URI` | `https://.../api/auth/facebook/callback` | Debe coincidir con Facebook |
| `EMAILJS_SERVICE_ID` / `EMAILJS_TEMPLATE_ID` | — | Servicio y plantilla de EmailJS |
| `EMAILJS_PUBLIC_KEY` / `EMAILJS_PRIVATE_KEY` | — | Claves de EmailJS |
| `CORS_ORIGIN` | `*` o `https://miapp.com` | Orígenes permitidos |

### srv-gestion

`PORT` (3000), `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`.

### srv-reportes

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `PORT` | `3002` | Puerto del servicio |
| `JWT_SECRET` | igual que autenticación | Verifica el token |
| `GESTION_URL` | `https://srv-gestion.onrender.com` | Dirección pública de gestión (sin `/` final) |
| `GESTION_TIMEOUT_MS` | `15000` | Espera máxima de la llamada HTTPS |
| `CORS_ORIGIN` | `*` | Orígenes permitidos |

---

## 4. Base de datos: PostgreSQL en Supabase

1. Cree un proyecto gratuito en Supabase.
2. En **Connect** copie la cadena del **pooler** (el host es
   `aws-0-<region>.pooler.supabase.com`, el usuario `postgres.<ref>`), con SSL.
   La conexión directa del plan gratuito solo funciona por IPv6, por eso se usa el pooler.
3. En el **SQL Editor** ejecute, en este orden:
   `parametrization/01_authentication.sql`, `parametrization/02_personal_management.sql`
   y, si quiere datos de prueba, `parametrization/03_datos_ejemplo.sql`.
   Las tablas quedan en los esquemas `authentication` y `personal_management`,
   **nunca en `public`**.
4. En el panel de Render (o Vercel) configure `DATABASE_URL` en cada servicio.
   * Render: modo **session**, puerto `5432`.
   * Vercel: modo **transaction**, puerto `6543`; el código ya usa `{ prepare: false }`.

Cada servicio usa únicamente su esquema: autenticación → `authentication`;
gestión → `personal_management`; reportes no tiene base propia.

---

## 5. Configuración de Google, Facebook y EmailJS

### Google (OAuth 2.0)

1. Google Cloud Console → **Credenciales** → **Crear credenciales** → **ID de cliente OAuth**.
2. Tipo: aplicación web. URI de redirección autorizado:
   `https://<su-servicio-auth>/api/auth/google/callback`
   (en local: `http://localhost:3001/api/auth/google/callback`).
3. Copie el ID y el secreto en `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
4. En **Pantalla de consentimiento**, agregue su correo como usuario de prueba.
5. Permisos solicitados: `openid email profile` (solo los necesarios).

El backend genera un `state` aleatorio, lo guarda en la base de datos y lo consume en
el callback (un solo uso, 10 minutos).

### Facebook (OAuth 2.0)

1. Meta for Developers → **Crear aplicación** (tipo Consumidor) → producto **Facebook Login**.
2. URI de redirección OAuth válido:
   `https://<su-servicio-auth>/api/auth/facebook/callback`
   (en local: `http://localhost:3001/api/auth/facebook/callback`).
3. Copie App ID y App Secret en `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET`.
4. Permisos: `email,public_profile`. En modo desarrollo solo ingresan las cuentas con
   un rol en la aplicación.
5. Si Facebook no entrega el correo, el callback responde con un error claro y no crea
   la cuenta (requisito B4).

En ambos casos el callback redirige a `APP_REDIRECT_URL?codigo=...`; el JWT **nunca**
viaja en la URL. El cliente canjea el código con `POST /api/auth/oauth/token`.

### EmailJS (verificación del correo)

1. Cree la cuenta y conecte un servicio de correo (por ejemplo Gmail).
2. Cree una plantilla con estas variables:

   | Variable | Uso |
   | --- | --- |
   | `{{to_email}}` | Destinatario (en el campo **To Email**) |
   | `{{to_name}}` / `{{nombre}}` | Nombre de la persona |
   | `{{codigo}}` | Código de 6 dígitos |
   | `{{enlace}}` | Enlace de verificación |
   | `{{expira}}` | Texto "15 minutos" |

3. Copie **Service ID**, **Template ID**, **Public Key** y **Private Key** en las
   variables `EMAILJS_*`.
4. En **Account → Security** active las peticiones de aplicaciones que no son un
   navegador (API access), que vienen desactivadas.
5. El envío se hace desde el backend con `@emailjs/nodejs`; la app nunca envía el correo.

---

## 6. Despliegue en Render o Vercel

Render (recomendado, un Web Service por servicio):

1. **New → Web Service**, conecte el repositorio y elija la rama del servicio
   (`srv-autenticacion`, `srv-gestion` o `srv-reportes`).
2. Build: `npm install`. Start: `npm start`.
3. Configure las variables de la sección 3 en **Environment**.
4. Copie la URL pública y actualice `GESTION_URL` en reportes, `PUBLIC_URL`,
   `APP_REDIRECT_URL` y las direcciones de retorno de Google/Facebook.
5. Repita para los otros dos servicios con **el mismo `JWT_SECRET`**.

Vercel: un proyecto por rama; en **Settings → Environments → Production → Branch
Tracking** seleccione la rama del servicio y use el dominio de producción (las
direcciones de vista previa pueden pedir inicio de sesión). Recuerde el pooler en modo
transacción (puerto 6543) y `prepare: false`, que ya está en el código.

Cada servicio responde `GET /` con `{ "servicio": "...", "estado": "activo" }` para
comprobar que está en línea. En el plan gratuito de Render el servicio se suspende tras
15 minutos sin tráfico: ábralo antes de la revisión.

---

## 7. Endpoints

Todas las respuestas son JSON, excepto el PDF y las redirecciones OAuth. Error uniforme:

```json
{ "error": "mensaje", "detalles": ["detalle opcional"] }
```

### Autenticación (base `/api/auth`)

| Método y ruta | Entrada | Respuesta |
| --- | --- | --- |
| `POST /registro` | `correo`, `password`, `nombre` | `201` y envío de la verificación. `409` si el correo existe |
| `POST /verificar` | `correo`, `codigo` | `200`. `400` si es inválido, usado, vencido o bloqueado |
| `GET /verificar` | `correo`, `codigo` (enlace del correo) | `200` con página HTML de confirmación |
| `POST /reenviar-verificacion` | `correo` | `200`; anula el código anterior |
| `POST /login` | `correo`, `password` | `200` con `token`, `tipo`, `expiraEn`, `cuenta`. `401` credenciales. `403` sin verificar |
| `GET /google` y `/google/callback` | — | Redirección a Google y regreso con `?codigo=` |
| `GET /facebook` y `/facebook/callback` | — | Redirección a Facebook y regreso con `?codigo=` |
| `POST /oauth/token` | `codigo` | `200` con el JWT. `401` si el código es inválido, usado o venció |
| `GET /oauth/resultado` | `codigo` o `error` | `200` mostrando el código (página de prueba) |
| `GET /perfil` | `Authorization: Bearer` | `200` con los datos de la cuenta, sin datos sensibles |

### Gestión de personal (base `/api`, todas exigen token)

| Recurso | Endpoints |
| --- | --- |
| Personas | `GET /usuarios` · `GET /usuarios/detalle-completo` · `GET /usuarios/:id` · `POST /usuarios` · `PUT /usuarios/:id` · `DELETE /usuarios/:id` |
| Teléfonos | `GET /telefonos` · `GET /telefonos/usuario/:usuarioId` · `POST /telefonos` · `PUT /telefonos/:id` · `DELETE /telefonos/:id` |
| Redes sociales | `GET /redes-sociales` · `POST /redes-sociales` · `PUT /redes-sociales/:id` · `DELETE /redes-sociales/:id` |
| Perfiles sociales | `GET /perfiles-sociales` · `GET /perfiles-sociales/usuario/:usuarioId` · `POST /perfiles-sociales` · `PUT /perfiles-sociales/:redSocialId/:usuarioId` · `DELETE /perfiles-sociales/:redSocialId/:usuarioId` |

`GET /usuarios/detalle-completo` entrega todas las personas activas con sus teléfonos y
perfiles en una sola respuesta; lo usa el servicio de reportes.

Reglas: borrado lógico de personas (`estado = 0`), edad calculada en el servidor, fecha
de nacimiento no futura, tipos de teléfono `Celular | Fijo | Trabajo | Otro`, una persona
no puede tener dos perfiles de la misma red (`409`) y no se borra una red con perfiles
asociados (`409`).

### Reportes (base `/api`)

| Método y ruta | Respuesta |
| --- | --- |
| `GET /reportes/personas` | `200` `application/pdf` con `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`. Sin token: `401`. Gestión caída: `502`/`503` en JSON |

El PDF incluye título, fecha y hora de generación, correo de la cuenta, total de personas,
cada persona activa con nombre, fecha de nacimiento, edad y ciudad, sus teléfonos
(número, tipo, activo) y sus perfiles (red, URL). Quien no tenga datos aparece con
“Sin registros”, y todas las páginas llevan “Página X de Y”.

---

## 8. Patrones de diseño

| Patrón | Servicio | Archivo | Problema que resuelve | Justificación |
| --- | --- | --- | --- | --- |
| **Strategy** | Autenticación | `src/strategies/google.strategy.js`, `facebook.strategy.js` | Cada proveedor OAuth tiene URLs, scopes y respuestas distintas | Google y Facebook implementan la misma interfaz (`urlAutorizacion`, `intercambiarCodigo`, `obtenerPerfil`) y el flujo las usa indistintamente |
| **Factory Method** | Autenticación | `src/strategies/estrategia.factory.js` | No acoplar el controlador a las clases concretas de cada proveedor | `crearEstrategiaOAuth(proveedor)` devuelve la estrategia correcta y valida que esté configurada |
| **Adapter** | Reportes | `src/services/gestion.client.js` | La respuesta HTTP de gestión debe convertirse en el arreglo de personas que dibuja el PDF | Aísla la llamada HTTPS, el timeout y los errores de red en un único punto |
| **Facade** | Reportes | `src/services/reporteFacade.js` | El controlador no debe conocer consulta + organización + dibujo | Un solo método `generarReporte()` coordina todo el proceso |
| **Observer** | Autenticación | `src/patterns/eventBus.js` + `src/services/email.service.js` | El registro no debe depender del envío del correo | El evento `cuenta:registrada` dispara el suscriptor que envía la verificación; si EmailJS falla, el registro continúa y avisa |
| **Singleton** | Los tres | `src/db.js` (autenticación y gestión), configuración | Una sola conexión/pool y una sola configuración por proceso | Se inicializa una vez y se reutiliza; también centraliza el cambio entre Supabase y PGlite local |

Además, los modelos aíslan todo el SQL (estilo Repository), de modo que los
controladores no contienen consultas y los modelos no conocen `req` ni `res`.

---

## 9. Requisitos técnicos

* Node.js 20.12+ y Express 4. CommonJS en los tres servicios.
* PostgreSQL en Supabase con el paquete `postgres` (o PGlite solo en local).
  Todas las consultas usan parámetros `$1, $2, ...`; no se concatena SQL.
* Contraseñas con **scrypt + sal** (`scrypt$sal$hash`), comparación con
  `crypto.timingSafeEqual`. Los códigos de verificación y los códigos OAuth se guardan
  como hash SHA-256, de un solo uso y con vencimiento (15 min y 5 min).
* JWT HS256 firmado solo por autenticación; gestión y reportes lo verifican por su
  cuenta y responden `401` si falta, es falso o venció.
* Validación en el servidor: correo, contraseña (8+, mayúscula, minúscula y número),
  textos con longitud máxima, fecha real y no futura, teléfono de 7 a 15 dígitos,
  tipos permitidos, URLs `http(s)://` e identificadores enteros positivos. La edad, el
  estado y la verificación nunca se toman del cliente.
* Manejo central de errores y códigos `200/201/400/401/403/404/409/500/502/503`;
  nunca se expone la traza ni el SQL.
* Clases de dominio con campos privados (`#`) y `toJSON()` sin datos sensibles.
* CORS y direcciones configurables por variables de entorno.

### Paquete del PDF

Se usa **`pdfkit`**, instalado con `npm install pdfkit` y declarado en `dependencies`
de la rama `srv-reportes` (`package.json`). Genera el PDF en memoria y lo envía en la
misma respuesta, sin guardar archivos en el servidor.

---

## 10. Entrega

* Código en las ramas `srv-autenticacion`, `srv-gestion` y `srv-reportes`; `main` con
  README, SQL, Postman y docs.
* `parametrization/01_authentication.sql`, `02_personal_management.sql` y
  `03_datos_ejemplo.sql` (datos ficticios).
* `postman/Trabajo_Final.postman_collection.json` con casos correctos y de error.
* `docs/reporte_ejemplo.pdf`, generado por el sistema.
* `docs/evidencias/`: capturas de despliegue, correo recibido, ingreso con Google y
  Facebook, operaciones CRUD y errores controlados (ver `docs/evidencias/LEEME.md`).
* Cuenta de prueba verificada: se entrega por un medio privado, **no** en el repositorio.
* Los `.env.example` no contienen valores secretos y `.gitignore` excluye `.env`,
  `node_modules` y `.pglite`.

### Antes de la revisión en clase

1. Compruebe que el proyecto de Supabase no esté pausado.
2. Abra `GET /` de los tres servicios para activarlos (Render gratuito se suspende).
3. Cambie `APP_REDIRECT_URL` al enlace profundo de la app (`miapp://auth`).
4. Tenga a mano las cuentas de Google, Facebook y correo.

---

## 11. Notas de la implementación

* **Sin DATABASE_URL en local** se usa PGlite (PostgreSQL embebido) para que todo sea
  ejecutable sin instalar un servidor. En producción `DATABASE_URL` es obligatoria:
  el servicio no arranca si falta en `NODE_ENV=production`.
* **Sin credenciales de EmailJS** el código de verificación se imprime en la consola
  para poder probar el flujo. Configure EmailJS para el envío real.
* El ingreso con Google y Facebook necesita credenciales válidas y las direcciones de
  retorno registradas; el código del flujo (state, vinculación de cuentas, código de un
  solo uso) está implementado y probado en la parte que no depende del proveedor.
* Swagger no se incluye: el contrato está en las tablas de endpoints y en Postman.
