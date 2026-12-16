CREATE TABLE IF NOT EXISTS app_logs (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  level text NOT NULL DEFAULT 'info' CHECK (level IN ('debug', 'info', 'warn', 'error')),
  source text NOT NULL DEFAULT 'server',
  message text NOT NULL DEFAULT '',
  method text,
  path text,
  status integer,
  duration_ms integer,
  request_body text,
  response_body text,
  error text,
  actor text,
  details jsonb
);
CREATE INDEX IF NOT EXISTS idx_app_logs_created_at ON app_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_app_logs_source_created ON app_logs (source, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_app_logs_level_created ON app_logs (level, created_at DESC);
