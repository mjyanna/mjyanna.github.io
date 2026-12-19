CREATE TABLE IF NOT EXISTS visits (
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  visitor TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(day, page, visitor)
);
CREATE TABLE IF NOT EXISTS flowers (
  id INTEGER PRIMARY KEY,
  visitor TEXT NOT NULL UNIQUE,
  kind INTEGER NOT NULL CHECK(kind BETWEEN 0 AND 4),
  planted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE VIEW IF NOT EXISTS daily AS
  SELECT day, page, SUM(views) AS pageviews, COUNT(*) AS browsers
  FROM visits GROUP BY day, page;
CREATE VIEW IF NOT EXISTS totals AS
  SELECT page, SUM(views) AS pageviews, COUNT(DISTINCT visitor) AS browsers
  FROM visits GROUP BY page;
