CREATE TABLE IF NOT EXISTS briefs (
  id SERIAL PRIMARY KEY,
  original_request TEXT NOT NULL,
  masked_request TEXT NOT NULL,
  confirmed_items JSONB NOT NULL DEFAULT '[]',
  unclear_items JSONB NOT NULL DEFAULT '[]',
  missing_items JSONB NOT NULL DEFAULT '[]',
  deliverables_checklist JSONB NOT NULL DEFAULT '[]',
  client_questions JSONB NOT NULL DEFAULT '[]',
  risk_flags JSONB NOT NULL DEFAULT '[]',
  readiness_score INTEGER NOT NULL DEFAULT 0,
  draft_text TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);