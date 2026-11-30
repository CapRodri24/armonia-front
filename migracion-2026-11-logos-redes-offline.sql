-- Migración: carrusel de logos, «Texto e imágenes por», redes sociales en noticias
-- y clave para reintentar envíos sin conexión sin duplicar registros.
-- Idempotente: se puede ejecutar más de una vez. No modifica ni borra contenido.

BEGIN;

-- 1. Bloque 'logos'.
ALTER TABLE bloque_editorial DROP CONSTRAINT IF EXISTS bloque_editorial_tipo_check;
ALTER TABLE bloque_editorial ADD CONSTRAINT bloque_editorial_tipo_check
    CHECK (tipo IN ('parrafo', 'subtitulo', 'imagen', 'carrusel', 'logos', 'enlace', 'video', 'pdf'));

ALTER TABLE bloque_editorial DROP CONSTRAINT IF EXISTS bloque_campos_segun_tipo;
ALTER TABLE bloque_editorial ADD CONSTRAINT bloque_campos_segun_tipo CHECK (
        (tipo IN ('parrafo', 'subtitulo')
            AND NULLIF(btrim(texto_es), '') IS NOT NULL
            AND NULLIF(btrim(texto_en), '') IS NOT NULL
            AND id_imagen IS NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo = 'imagen' AND id_imagen IS NOT NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo IN ('carrusel', 'logos') AND id_imagen IS NULL AND url IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo IN ('enlace', 'video') AND NULLIF(btrim(url), '') IS NOT NULL AND id_imagen IS NULL AND id_archivo_pdf IS NULL)
        OR (tipo = 'pdf' AND id_archivo_pdf IS NOT NULL AND id_imagen IS NULL AND url IS NULL)
    );

CREATE OR REPLACE FUNCTION validar_foto_carrusel() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM bloque_editorial WHERE id_bloque = NEW.id_bloque AND tipo IN ('carrusel', 'logos')) THEN
        RAISE EXCEPTION 'Las imágenes del carrusel requieren un bloque de tipo carrusel';
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION impedir_cambio_bloque_carrusel() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.tipo IN ('carrusel', 'logos') AND NEW.tipo <> OLD.tipo
       AND EXISTS (SELECT 1 FROM carrusel_imagen WHERE id_bloque = OLD.id_bloque) THEN
        RAISE EXCEPTION 'Elimina antes las imágenes del carrusel para cambiar su tipo';
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION comprobar_minimo_carrusel() RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE objetivo BIGINT;
BEGIN
    IF TG_TABLE_NAME = 'bloque_editorial' THEN
        objetivo := NEW.id_bloque;
    ELSE
        objetivo := CASE WHEN TG_OP = 'DELETE' THEN OLD.id_bloque ELSE NEW.id_bloque END;
    END IF;
    IF EXISTS (SELECT 1 FROM bloque_editorial WHERE id_bloque = objetivo AND tipo = 'carrusel')
       AND (SELECT COUNT(*) FROM carrusel_imagen WHERE id_bloque = objetivo) < 2 THEN
        RAISE EXCEPTION 'El carrusel % necesita como mínimo dos imágenes', objetivo;
    END IF;
    IF EXISTS (SELECT 1 FROM bloque_editorial WHERE id_bloque = objetivo AND tipo = 'logos')
       AND NOT EXISTS (SELECT 1 FROM carrusel_imagen WHERE id_bloque = objetivo) THEN
        RAISE EXCEPTION 'El carrusel de logos % necesita al menos un logo', objetivo;
    END IF;
    IF TG_TABLE_NAME = 'carrusel_imagen' AND TG_OP = 'UPDATE'
       AND OLD.id_bloque IS DISTINCT FROM NEW.id_bloque
       AND EXISTS (SELECT 1 FROM bloque_editorial WHERE id_bloque = OLD.id_bloque AND tipo = 'carrusel')
       AND (SELECT COUNT(*) FROM carrusel_imagen WHERE id_bloque = OLD.id_bloque) < 2 THEN
        RAISE EXCEPTION 'El carrusel % necesita como mínimo dos imágenes', OLD.id_bloque;
    END IF;
    RETURN NULL;
END;
$$;

-- 2. «Texto e imágenes por» y redes sociales.
ALTER TABLE noticia ADD COLUMN IF NOT EXISTS texto_imagenes_por VARCHAR(1000);
ALTER TABLE noticia ADD COLUMN IF NOT EXISTS red_social VARCHAR(20);
ALTER TABLE noticia ADD COLUMN IF NOT EXISTS red_url VARCHAR(500);

ALTER TABLE noticia DROP CONSTRAINT IF EXISTS noticia_texto_imagenes_exclusivo;
ALTER TABLE noticia ADD CONSTRAINT noticia_texto_imagenes_exclusivo CHECK (texto_imagenes_por IS NULL OR (btrim(texto_imagenes_por) <> '' AND autor IS NULL AND fotos_por IS NULL));
ALTER TABLE noticia DROP CONSTRAINT IF EXISTS noticia_red_social_valida;
ALTER TABLE noticia ADD CONSTRAINT noticia_red_social_valida CHECK ((red_social IS NULL AND red_url IS NULL) OR (red_social IS NOT NULL AND red_url IS NOT NULL AND btrim(red_url) <> '' AND id_categoria_noticia = 'social'));

-- 3. Clave de envío (modo sin conexión).
ALTER TABLE contenido_editorial ADD COLUMN IF NOT EXISTS clave_cliente UUID;
CREATE UNIQUE INDEX IF NOT EXISTS contenido_editorial_clave_cliente_key ON contenido_editorial (clave_cliente);

COMMIT;
