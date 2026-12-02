-- Migración: bloques «cifra» (dato destacado) y «linea_tiempo» (hitos por año) en noticias, programas y paisajes.
-- Idempotente: se puede ejecutar más de una vez. No cambia el contenido existente.

BEGIN;

ALTER TABLE bloque_editorial DROP CONSTRAINT IF EXISTS bloque_editorial_tipo_check;
ALTER TABLE bloque_editorial ADD CONSTRAINT bloque_editorial_tipo_check
    CHECK (tipo IN ('parrafo', 'subtitulo', 'imagen', 'carrusel', 'logos', 'enlace', 'video', 'pdf', 'cifra', 'linea_tiempo'));

ALTER TABLE bloque_editorial DROP CONSTRAINT IF EXISTS bloque_campos_segun_tipo;
ALTER TABLE bloque_editorial ADD CONSTRAINT bloque_campos_segun_tipo CHECK (
        (tipo IN ('parrafo', 'subtitulo', 'cifra', 'linea_tiempo')
            AND NULLIF(btrim(texto_es), '') IS NOT NULL
            AND NULLIF(btrim(texto_en), '') IS NOT NULL
            AND id_imagen IS NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo = 'imagen' AND id_imagen IS NOT NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo IN ('carrusel', 'logos') AND id_imagen IS NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo IN ('enlace', 'video') AND NULLIF(btrim(url), '') IS NOT NULL AND id_imagen IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo = 'pdf' AND id_archivo_pdf IS NOT NULL AND id_imagen IS NULL AND url IS NULL)
    );

COMMENT ON COLUMN bloque_editorial.texto_es IS 'Texto del bloque. En «cifra» es el dato (por ejemplo 184) y en «linea_tiempo» un hito por línea: «año | texto».';
COMMENT ON COLUMN bloque_editorial.pie_es IS 'Pie de foto, o la descripción del dato en los bloques «cifra».';

COMMIT;
