ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1));
ALTER TABLE users ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0, 1));

ALTER TABLE posts ADD COLUMN scheduled_at TEXT;
ALTER TABLE case_studies ADD COLUMN scheduled_at TEXT;

ALTER TABLE leads ADD COLUMN internal_note TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN assignee_user_id TEXT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE leads ADD COLUMN follow_up_at TEXT;

CREATE INDEX IF NOT EXISTS idx_posts_scheduled ON posts(status, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_case_studies_scheduled ON case_studies(status, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_leads_follow_up ON leads(follow_up_at);
CREATE INDEX IF NOT EXISTS idx_leads_assignee ON leads(assignee_user_id);

CREATE TABLE IF NOT EXISTS content_revisions (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('post', 'case_study')),
  entity_id TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  snapshot_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_revisions_entity ON content_revisions(entity_type, entity_id, created_at DESC);
