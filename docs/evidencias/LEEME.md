# Evidencias

Guarde aquí las capturas de pantalla de la revisión, **sin secretos visibles**
(no muestre claves, cadenas de conexión ni tokens completos).

Nombres sugeridos:

| Archivo | Qué debe mostrar |
| --- | --- |
| `01-despliegue-autenticacion.png` | Servicio en Render/Vercel con la rama `srv-autenticacion` y su URL pública |
| `02-despliegue-gestion.png` | Servicio con la rama `srv-gestion` |
| `03-despliegue-reportes.png` | Servicio con la rama `srv-reportes` |
| `04-registro.png` | `POST /api/auth/registro` respondiendo `201` |
| `05-correo-verificacion.png` | Correo real recibido desde EmailJS con el código o enlace |
| `06-login.png` | `POST /api/auth/login` respondiendo `200` con el token |
| `07-google.png` | Pantalla de Google y regreso a `/api/auth/oauth/resultado` con el código |
| `08-facebook.png` | Pantalla de Facebook y regreso con el código |
| `09-personas.png` | Operación de personas (crear, listar o detalle) |
| `10-telefonos.png` | Operación de teléfonos |
| `11-redes-perfiles.png` | Operación de redes o perfiles, incluido un `409` |
| `12-errores.png` | Errores controlados (`401`, `400`, `409`, `404`) |
| `13-reporte.png` | Descarga del PDF (`Content-Type: application/pdf`) |

El PDF de ejemplo del sistema está en `docs/reporte_ejemplo.pdf`.

La cuenta de prueba verificada (correo y contraseña) se entrega al instructor por un
medio privado; no se escribe en el repositorio.
