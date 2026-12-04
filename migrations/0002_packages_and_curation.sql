-- Content-integration extension (backward-compatible).
--
-- 1. Commercial packages: the PDF lists six MMK packages that were previously
--    hardcoded in the locale dictionary. This table lets an administrator edit
--    price, inclusions, ordering, and featured status from the admin console.
-- 2. Posts gain a `featured` flag so the homepage Featured Insights section can
--    be curated from the CMS (previously hardcoded slugs).
-- 3. Case studies and posts gain `sort_order` so ordering is admin-controllable
--    (previously ordering was implied by publication date only).

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  price_mmk INTEGER NOT NULL,
  price_label TEXT NOT NULL,
  items_json TEXT NOT NULL DEFAULT '[]',
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- SQLite ALTER TABLE ADD COLUMN cannot add a UNIQUE or PRIMARY KEY, but plain
-- columns with defaults are fine and are a no-op if already present.
ALTER TABLE posts ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;
ALTER TABLE posts ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE case_studies ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_packages_sort ON packages(sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON posts(featured);
CREATE INDEX IF NOT EXISTS idx_case_studies_sort ON case_studies(sort_order ASC);
