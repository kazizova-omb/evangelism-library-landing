-- Download counter for the GC Evangelism archive (/archive). One row per day, file and country.
-- No personal data: no IP, no user agent, no cookies.
CREATE TABLE IF NOT EXISTS archive_downloads (
  day     TEXT NOT NULL,              -- YYYY-MM-DD (UTC)
  file    TEXT NOT NULL,              -- "<lang>/<file name>", e.g. "en/its-time.pdf"
  country TEXT NOT NULL DEFAULT 'XX', -- two-letter code from Cloudflare, XX if unknown
  count   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, file, country)
);
