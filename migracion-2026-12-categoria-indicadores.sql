-- Diciembre 2026 · Observaciones del 10 de diciembre.
-- 1) Cada contenido de un paisaje es «programa», «proyecto» o «anterior» (iniciativa anterior).
-- 2) Indicadores acumulados por gestión (corte a diciembre), editables desde la administración.
-- Idempotente: se puede ejecutar más de una vez.

ALTER TABLE programa ADD COLUMN IF NOT EXISTS categoria VARCHAR(12) NOT NULL DEFAULT 'programa';
ALTER TABLE programa DROP CONSTRAINT IF EXISTS programa_categoria_check;
ALTER TABLE programa ADD CONSTRAINT programa_categoria_check CHECK (categoria IN ('programa', 'proyecto', 'anterior'));
COMMENT ON COLUMN programa.categoria IS 'programa | proyecto | anterior (iniciativa anterior): agrupa los contenidos dentro del paisaje.';

CREATE TABLE IF NOT EXISTS indicador_gestion (
    gestion SMALLINT PRIMARY KEY CHECK (gestion BETWEEN 1996 AND 2100),
    especies_aves INTEGER CHECK (especies_aves >= 0),
    plantines BIGINT CHECK (plantines >= 0),
    hectareas NUMERIC(14, 2) CHECK (hectareas >= 0),
    comunidades INTEGER CHECK (comunidades >= 0),
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT TIMEZONE('America/La_Paz', NOW())
);
COMMENT ON TABLE indicador_gestion IS 'Indicadores acumulados de Armonía con corte a diciembre de cada gestión; la web muestra la más reciente. NULL = «Próximamente».';
