-- Anonymous structural absorption of the collective web vessel (POST /api/dwelling/absorb).
-- One row per (canonical release, kind, key) with a saturating weight and the UTC day it last moved.
--   kind 'operator'    key = 8 hex digits: FNV-1a 32-bit hash of a canonical operator id
--   kind 'facet'       key = '<projection>:<3 hex digits>': projection and 12-bit Hilbert cell
--   kind 'controller'  key = deepen | retry | split | stop
--   kind 'meta'        key = 'requests:<day>': accepted requests of one UTC day
-- No address, no location, no text, no identifier of a person or a visit is stored.

CREATE TABLE IF NOT EXISTS dwelling_absorption (
  canonical TEXT NOT NULL,
  kind TEXT NOT NULL,
  key TEXT NOT NULL,
  weight INTEGER NOT NULL,
  day TEXT NOT NULL,
  PRIMARY KEY (canonical, kind, key)
);
CREATE INDEX IF NOT EXISTS idx_dwelling_absorption_rank ON dwelling_absorption(kind, weight DESC);
