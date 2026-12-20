-- Diciembre 2026 · Fecha opcional de los recursos. Los que ya existen quedan sin fecha. Idempotente.

BEGIN;

ALTER TABLE recurso ADD COLUMN IF NOT EXISTS fecha DATE;
COMMENT ON COLUMN recurso.fecha IS 'Fecha del documento, elegida en la administración. NULL = sin fecha (no se muestra ni entra en el filtro).';

COMMIT;
