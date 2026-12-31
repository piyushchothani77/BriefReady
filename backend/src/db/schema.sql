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

-- Additive, idempotent migrations for existing briefs tables
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS project_name TEXT NOT NULL DEFAULT 'Untitled Project';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'analysed';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS objectives JSONB NOT NULL DEFAULT '[]';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS constraints JSONB NOT NULL DEFAULT '[]';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS mentioned_items JSONB NOT NULL DEFAULT '[]';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS contradictions JSONB NOT NULL DEFAULT '[]';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS readiness_breakdown JSONB NOT NULL DEFAULT '{}';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS final_brief JSONB NOT NULL DEFAULT '{}';

-- Multi-round clarification history (stores masked client answers only by default for privacy)
CREATE TABLE IF NOT EXISTS clarification_rounds (
  id SERIAL PRIMARY KEY,
  brief_id INTEGER NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL,
  questions_asked JSONB NOT NULL DEFAULT '[]',
  masked_answers TEXT NOT NULL,
  evaluation JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (brief_id, round_number)
);
