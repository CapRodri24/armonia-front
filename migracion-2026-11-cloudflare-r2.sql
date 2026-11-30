-- Migración: imágenes y PDF en Cloudflare R2. Agrega la ruta del archivo (r2_key).
-- Idempotente y sin pérdida: conserva la columna BYTEA hasta que todo esté copiado y verificado.

BEGIN;

ALTER TABLE imagen ADD COLUMN IF NOT EXISTS r2_key VARCHAR(120) UNIQUE;
ALTER TABLE imagen ADD COLUMN IF NOT EXISTS tamano_bytes BIGINT;
ALTER TABLE imagen ALTER COLUMN archivo DROP NOT NULL;
ALTER TABLE imagen DROP CONSTRAINT IF EXISTS imagen_archivo_no_vacio;
ALTER TABLE imagen ADD CONSTRAINT imagen_archivo_no_vacio CHECK (r2_key IS NOT NULL OR (archivo IS NOT NULL AND octet_length(archivo) > 0));

ALTER TABLE archivo_pdf ADD COLUMN IF NOT EXISTS r2_key VARCHAR(120) UNIQUE;
ALTER TABLE archivo_pdf ALTER COLUMN tamano_bytes DROP EXPRESSION IF EXISTS;
ALTER TABLE archivo_pdf ALTER COLUMN archivo DROP NOT NULL;
ALTER TABLE archivo_pdf DROP CONSTRAINT IF EXISTS archivo_pdf_no_vacio;
ALTER TABLE archivo_pdf ADD CONSTRAINT archivo_pdf_no_vacio CHECK (r2_key IS NOT NULL OR (archivo IS NOT NULL AND octet_length(archivo) > 0));

COMMENT ON COLUMN imagen.r2_key IS 'Ruta del archivo en Cloudflare R2 (imagenes/uuid.ext).';
COMMENT ON COLUMN imagen.archivo IS 'Contenido anterior a R2; NULL en los registros nuevos.';
COMMENT ON COLUMN archivo_pdf.r2_key IS 'Ruta del archivo en Cloudflare R2 (pdf/uuid.pdf).';
COMMENT ON COLUMN archivo_pdf.archivo IS 'Contenido anterior a R2; NULL en los registros nuevos.';
COMMENT ON COLUMN archivo_pdf.tamano_bytes IS 'Tamaño del PDF en bytes.';

COMMIT;
