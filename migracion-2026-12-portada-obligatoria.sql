-- Diciembre 2026 · Un paisaje solo puede estar en el inicio si tiene foto de portada.
-- Ejecutar después de «migracion-2026-12-paisajes-home.sql» y de subir las portadas de los paisajes que ya están
-- en el inicio; si alguno no tiene, la restricción falla y no cambia nada. Idempotente.

BEGIN;

ALTER TABLE paisaje DROP CONSTRAINT IF EXISTS paisaje_home_con_portada;
ALTER TABLE paisaje ADD CONSTRAINT paisaje_home_con_portada CHECK (NOT mostrar_home OR id_portada IS NOT NULL);

COMMIT;
