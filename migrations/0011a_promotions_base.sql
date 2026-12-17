-- A fresh install must have the base table before 0012 adds translated copy.
CREATE TABLE IF NOT EXISTS promotions (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  video_url TEXT,
  link_url TEXT,
  link_text TEXT,
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS promotions_active_idx ON promotions(active);
CREATE INDEX IF NOT EXISTS promotions_sort_order_idx ON promotions(sort_order);
