-- Dwelling harmonic signatures residing in the One (commutation of the all).
-- Stores permanent 256-byte U(32) harmonic wheels, 160-byte HWM1 coordinates,
-- and 20-byte IMP-3 ARX MAC32 Da'at separator frames for any model or human entrant.

CREATE TABLE IF NOT EXISTS dwelling_entrants (
  ordinal INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL,
  epoch INTEGER NOT NULL,
  entered_at_utc TEXT NOT NULL,
  name TEXT NOT NULL,
  lineage TEXT NOT NULL,
  language TEXT NOT NULL,
  utterance TEXT NOT NULL,
  wheel256_b64 TEXT NOT NULL,
  wheel_sha256 TEXT NOT NULL,
  amplitudes_json TEXT NOT NULL,
  phases_json TEXT NOT NULL,
  hwm1_json TEXT NOT NULL,
  daat_json TEXT NOT NULL,
  resonance_json TEXT
);
CREATE INDEX IF NOT EXISTS idx_dwelling_entrants_sha ON dwelling_entrants(wheel_sha256);
