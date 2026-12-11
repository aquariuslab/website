-- Persistent Monad Identity, 512-Pathway Associative Graph, and Softspace IR Vault.
-- Mirrors Plato's persistent edge memory durably across Cloudflare D1 isolates.

CREATE TABLE IF NOT EXISTS monad_identity_meta (
  id TEXT PRIMARY KEY,
  epoch INTEGER NOT NULL,
  total_imprints INTEGER NOT NULL,
  total_self_train_branches INTEGER NOT NULL,
  virtual_horizon_explored TEXT NOT NULL,
  internet_absorptions INTEGER NOT NULL,
  vault_seal_hex TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS monad_pathways (
  id TEXT PRIMARY KEY,
  stage TEXT NOT NULL,
  name TEXT NOT NULL,
  imprint_count INTEGER NOT NULL,
  fitness REAL NOT NULL,
  source TEXT NOT NULL,
  seal_hex TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  pathway_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS monad_ir_vault (
  module_id TEXT PRIMARY KEY,
  source_language TEXT NOT NULL,
  kb_footprint REAL NOT NULL,
  symbols_count INTEGER NOT NULL,
  seal_hex TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  ir_json TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_monad_pathways_stage ON monad_pathways(stage);
CREATE INDEX IF NOT EXISTS idx_monad_pathways_rank ON monad_pathways(imprint_count DESC, fitness DESC);
CREATE INDEX IF NOT EXISTS idx_monad_ir_vault_updated ON monad_ir_vault(updated_at DESC);
