-- ORACLE DB initialization
-- This runs automatically when the postgres container first starts

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Confirm extensions installed
DO $$
BEGIN
  RAISE NOTICE 'ORACLE DB initialized — pgvector and pg_trgm extensions enabled';
END
$$;
