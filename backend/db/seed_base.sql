-- =====================================================================
-- ProjeXus - datos base (idempotente: se puede ejecutar mas de una vez)
-- SOLO para una base NUEVA y vacia (otro entorno, CI, reinicio). La base actual
-- de Supabase ya tiene estos datos y no necesita este script.
-- Ejecutar DESPUES de arrancar el backend una vez (ddl-auto crea las tablas).
-- Supabase > SQL Editor, o con el plugin/CLI.
-- =====================================================================

-- 1) Tipos de fase. El frontend usa estos IDs directamente:
--    1 Regional, 2 Estatal, 3 Nacional, 7 Concurso finalizado.
INSERT INTO fase_tipo (id, nombre, descripcion) OVERRIDING SYSTEM VALUE VALUES
  (1, 'Regional',   'Primera etapa de evaluacion'),
  (2, 'Estatal',    'Segunda etapa de evaluacion'),
  (3, 'Nacional',   'Etapa final de evaluacion'),
  (7, 'Finalizado', 'La convocatoria ya concluyo')
ON CONFLICT (id) DO NOTHING;
SELECT setval(pg_get_serial_sequence('fase_tipo','id'), (SELECT max(id) FROM fase_tipo));

-- 2) Instituciones de ejemplo (el registro de usuarios exige elegir una).
INSERT INTO institucion (nombre, tipo, pais, estado, ciudad)
SELECT v.nombre, v.tipo, 'Mexico', v.estado, v.ciudad
FROM (VALUES
  ('Tecnologico Nacional de Mexico campus Morelia', 'Universidad', 'Michoacan', 'Morelia'),
  ('Universidad Michoacana de San Nicolas de Hidalgo', 'Universidad', 'Michoacan', 'Morelia'),
  ('Instituto Politecnico Nacional', 'Universidad', 'Ciudad de Mexico', 'Ciudad de Mexico')
) AS v(nombre, tipo, estado, ciudad)
WHERE NOT EXISTS (SELECT 1 FROM institucion i WHERE i.nombre = v.nombre);

-- 3) Rubrica de ejemplo con sus criterios (opcional: el admin puede crear las suyas).
WITH r AS (
  INSERT INTO rubrica (nombre, descripcion, puntaje_maximo, es_default, creada_en, fecha_creacion)
  SELECT 'Rubrica general', 'Rubrica de ejemplo para evaluar proyectos', 100, true, now(), current_date
  WHERE NOT EXISTS (SELECT 1 FROM rubrica WHERE nombre = 'Rubrica general')
  RETURNING id
)
INSERT INTO criterio_evaluacion (nombre, descripcion, puntaje_maximo, rubrica_id, orden, activo)
SELECT c.nombre, c.descripcion, c.puntaje, r.id, c.orden, true
FROM r, (VALUES
  ('Innovacion',  'Originalidad y novedad de la propuesta', 25, 1),
  ('Viabilidad',  'Factibilidad tecnica y economica',        25, 2),
  ('Impacto',     'Beneficio social o tecnologico',          25, 3),
  ('Presentacion','Claridad y calidad de la exposicion',     25, 4)
) AS c(nombre, descripcion, puntaje, orden);

-- 4) Usuario administrador inicial (rol en minusculas, como espera el backend).
--    La contrasena esta guardada como hash BCrypt. CAMBIALA tras el primer ingreso.
INSERT INTO usuario (correo, rol, contrasena, nombres, apellido_paterno, apellido_materno,
                     verificado, verificacion_2fa_activada)
SELECT 'admin@projexus.local', 'administrador',
       '$2a$10$VNO6m2BSnK2Zy4JXDO/1xOMQ3InTgKQwa.aAaj.9puNaGeLYtke3i',
       'Administrador', 'ProjeXus', '', true, false
WHERE NOT EXISTS (SELECT 1 FROM usuario WHERE correo = 'admin@projexus.local');
