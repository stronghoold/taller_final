-- Datos de ejemplo FICTICIOS para probar el sistema.
-- Ejecutar despues de 01_authentication.sql y 02_personal_management.sql.
-- No crea cuentas de acceso: registre una desde POST /api/auth/registro.

INSERT INTO personal_management.usuario (id, nombre, fecha_nacimiento, ciudad) VALUES
  (1, 'María José Peña Ríos',       '1992-03-14', 'Bogotá'),
  (2, 'Andrés Felipe Muñoz Cárdenas', '1988-07-22', 'Medellín'),
  (3, 'Sofía Ramírez Ospina',        '1995-11-05', 'Cali'),
  (4, 'Julián Andrade Beltrán',      '2000-01-30', 'Barranquilla'),
  (5, 'Valentina Ospina Giraldo',    '1997-09-18', 'Pereira'),
  (6, 'Santiago Cárdenas Quintero',  '1983-04-02', 'Bucaramanga')
ON CONFLICT (id) DO NOTHING;

INSERT INTO personal_management.red_social (id, nombre) VALUES
  (1, 'Instagram'),
  (2, 'LinkedIn'),
  (3, 'TikTok'),
  (4, 'X')
ON CONFLICT (id) DO NOTHING;

INSERT INTO personal_management.telefono (id, numero, tipo, activo, usuario_id) VALUES
  (1, '+573001234567', 'Celular', TRUE,  1),
  (2, '6017654321',    'Trabajo', FALSE, 1),
  (3, '6045551234',    'Fijo',    TRUE,  2),
  (4, '+573109876543', 'Celular', TRUE,  3),
  (5, '+573204567890', 'Celular', TRUE,  5),
  (6, '6076543210',    'Otro',    TRUE,  6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil) VALUES
  (1, 1, 'https://instagram.com/maria.pena'),
  (2, 1, 'https://linkedin.com/in/maria-pena'),
  (2, 2, 'https://linkedin.com/in/andres-munoz'),
  (1, 3, 'https://instagram.com/sofia.ramirez'),
  (3, 5, 'https://tiktok.com/@valentina.ospina'),
  (4, 6, 'https://x.com/santiago_cardenas')
ON CONFLICT (red_social_id, usuario_id) DO NOTHING;

-- Ajusta las secuencias despues de insertar identificadores explicitos.
SELECT setval(pg_get_serial_sequence('personal_management.usuario', 'id'),
              (SELECT MAX(id) FROM personal_management.usuario));
SELECT setval(pg_get_serial_sequence('personal_management.telefono', 'id'),
              (SELECT MAX(id) FROM personal_management.telefono));
SELECT setval(pg_get_serial_sequence('personal_management.red_social', 'id'),
              (SELECT MAX(id) FROM personal_management.red_social));
