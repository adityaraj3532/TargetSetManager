CREATE TABLE IF NOT EXISTS boards (
 id TEXT PRIMARY KEY,
 owner TEXT NOT NULL,
 kind TEXT NOT NULL,
 guest TEXT,
 invite TEXT UNIQUE,
 expires INTEGER,
 revision INTEGER NOT NULL DEFAULT 0,
 data TEXT NOT NULL DEFAULT '{"tasks":[],"notes":{},"goals":{},"schedules":{}}',
 UNIQUE(owner,kind)
);
