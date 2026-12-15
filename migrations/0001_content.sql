CREATE TABLE events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  description TEXT NOT NULL,
  rsvp_url TEXT,
  image_key TEXT,
  published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL
);
CREATE INDEX events_published_date ON events (published, start_date);

CREATE TABLE sermons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  speaker TEXT NOT NULL,
  date TEXT NOT NULL,
  duration TEXT,
  topic TEXT NOT NULL,
  description TEXT NOT NULL,
  video_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  image_key TEXT,
  published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL
);
CREATE INDEX sermons_published_date ON sermons (published, date);

CREATE TABLE testimonies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  category TEXT NOT NULL,
  quote TEXT NOT NULL,
  video_url TEXT,
  image_key TEXT,
  published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL
);
CREATE INDEX testimonies_published_created ON testimonies (published, created_at);

-- One row per fixed site photo that an editor has replaced.
CREATE TABLE site_images (
  slot TEXT PRIMARY KEY,
  image_key TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL
);
