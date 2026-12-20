-- Diciembre 2026 · Portada de los paisajes y paisajes que se muestran en el inicio.
-- La línea gráfica se define en el código (src/config/lineasGraficas.ts); aquí solo se guarda su identificador.
-- Idempotente: se puede ejecutar más de una vez. No borra ni cambia contenido existente.

BEGIN;

ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS id_portada BIGINT REFERENCES imagen(id_imagen) ON DELETE RESTRICT;
ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS mostrar_home BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS orden_home SMALLINT NOT NULL DEFAULT 1;
ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS linea_grafica VARCHAR(30);
ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS home_subtitulo_es VARCHAR(80);
ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS home_subtitulo_en VARCHAR(120);
ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS home_texto_es VARCHAR(320);
ALTER TABLE paisaje ADD COLUMN IF NOT EXISTS home_texto_en VARCHAR(480);
ALTER TABLE paisaje DROP CONSTRAINT IF EXISTS paisaje_home_con_linea;
ALTER TABLE paisaje ADD CONSTRAINT paisaje_home_con_linea CHECK (NOT mostrar_home OR linea_grafica IS NOT NULL);
ALTER TABLE paisaje DROP CONSTRAINT IF EXISTS paisaje_orden_home_valido;
ALTER TABLE paisaje ADD CONSTRAINT paisaje_orden_home_valido CHECK (orden_home BETWEEN 1 AND 99);

-- Los seis paisajes que ya estaban en el inicio, con los mismos textos. Solo la primera vez.
UPDATE paisaje p SET mostrar_home = TRUE, orden_home = v.orden, linea_grafica = v.linea,
       home_subtitulo_es = v.sub_es, home_subtitulo_en = v.sub_en, home_texto_es = v.txt_es, home_texto_en = v.txt_en
FROM contenido_editorial c, (VALUES
  ('Pastizales del Beni', 1, 'beni', 'Sabanas y humedales', 'Savannas and wetlands',
   'Sabanas inundables y humedales, hogar de la Paraba Barba Azul y de aves migratorias.',
   'Seasonally flooded savannas and wetlands, home to the Blue-throated Macaw and migratory birds.'),
  ('Yungas', 2, 'yungas', 'Bosques nublados', 'Cloud forests',
   'Bosques nublados de montaña con altísima diversidad y especies endémicas.',
   'Montane cloud forests with outstanding diversity and endemic species.'),
  ('Andes Altos', 3, 'andes', 'Montañas y fuentes de agua', 'Mountains and water sources',
   'Montañas, bofedales y bosques nativos de altura que sostienen agua y vida.',
   'Mountains, high wetlands and native forests that sustain water and life.'),
  ('Bosque Seco Interandino', 4, 'seco', 'Valles secos y cañones', 'Dry valleys and canyons',
   'Valles secos y cañones donde anida la Paraba Frente Roja, endémica de Bolivia.',
   'Dry valleys and canyons where the Red-fronted Macaw, endemic to Bolivia, nests.'),
  ('Amazonía', 5, 'amazonia', 'Bosques tropicales y ríos', 'Tropical forests and rivers',
   'Bosques tropicales y ríos del norte boliviano, refugio del Tororoi Enmascarado.',
   'Tropical forests and rivers of northern Bolivia, refuge of the Masked Antpitta.'),
  ('Impacto Nacional', 6, 'nacional', 'Áreas clave para la biodiversidad', 'Key Biodiversity Areas',
   'Armonía lideró la identificación de las 97 Áreas Clave para la Biodiversidad de Bolivia y, junto a comunidades y gobiernos, impulsa áreas protegidas subnacionales y campañas contra el tráfico de fauna para ampliar el impacto más allá de los cinco paisajes.',
   'Armonía led the identification of Bolivia''s 97 Key Biodiversity Areas and, with communities and governments, promotes subnational protected areas and campaigns against wildlife trafficking to extend its impact beyond the five landscapes.')
) AS v(titulo, orden, linea, sub_es, sub_en, txt_es, txt_en)
WHERE c.id_contenido = p.id_contenido AND lower(btrim(c.titulo_es)) = lower(v.titulo)
  AND NOT EXISTS (SELECT 1 FROM paisaje x WHERE x.linea_grafica IS NOT NULL);

COMMIT;
