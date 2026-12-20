-- Diciembre 2026 · Autor y programa en los recursos, y bloque «Resultados».
-- 1) recurso.autor y recurso.id_programa (solo en «Informes y memorias»).
-- 2) Bloque editorial «resultados»: un logro por línea, «dato | texto»; el título va en pie_es / pie_en.
-- Idempotente: se puede ejecutar más de una vez. No cambia el contenido existente.

BEGIN;

ALTER TABLE recurso ADD COLUMN IF NOT EXISTS autor VARCHAR(300);
ALTER TABLE recurso ADD COLUMN IF NOT EXISTS id_programa BIGINT REFERENCES programa(id_programa) ON DELETE SET NULL;
ALTER TABLE recurso DROP CONSTRAINT IF EXISTS recurso_programa_solo_informes;
ALTER TABLE recurso ADD CONSTRAINT recurso_programa_solo_informes CHECK (id_programa IS NULL OR id_tipo_recurso = 'informes');

ALTER TABLE bloque_editorial DROP CONSTRAINT IF EXISTS bloque_editorial_tipo_check;
ALTER TABLE bloque_editorial ADD CONSTRAINT bloque_editorial_tipo_check
    CHECK (tipo IN ('parrafo', 'subtitulo', 'imagen', 'carrusel', 'logos', 'enlace', 'video', 'pdf', 'cifra', 'linea_tiempo', 'resultados'));

ALTER TABLE bloque_editorial DROP CONSTRAINT IF EXISTS bloque_campos_segun_tipo;
ALTER TABLE bloque_editorial ADD CONSTRAINT bloque_campos_segun_tipo CHECK (
        (tipo IN ('parrafo', 'subtitulo', 'cifra', 'linea_tiempo', 'resultados')
            AND NULLIF(btrim(texto_es), '') IS NOT NULL
            AND NULLIF(btrim(texto_en), '') IS NOT NULL
            AND id_imagen IS NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo = 'imagen' AND id_imagen IS NOT NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo IN ('carrusel', 'logos') AND id_imagen IS NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo IN ('enlace', 'video') AND NULLIF(btrim(url), '') IS NOT NULL AND id_imagen IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo = 'pdf' AND id_archivo_pdf IS NOT NULL AND id_imagen IS NULL AND url IS NULL)
    );

COMMIT;
