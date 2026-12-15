CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS kkt (
  id bigserial PRIMARY KEY,
  kkt_reg_number text NOT NULL UNIQUE,
  kkt_factory_number text,
  fn_number text,
  name text,
  model text,
  state text,
  problem_indicator text,
  shift_status text,
  fn_state text,
  fn_reg_date timestamptz,
  fn_expire_date timestamptz,
  fn_months_count integer,
  cashdesk_end_date timestamptz,
  last_document_at timestamptz,
  last_document_state text,
  outlet_id text,
  outlet_name text,
  outlet_code text,
  outlet_address text,
  is_self_service boolean,
  partner_name text,
  partner_inn text,
  partner_contact_name text,
  partner_contact_phone text,
  partner_contact_email text,
  raw jsonb,
  info_raw jsonb,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_sync_at timestamptz,
  last_sync_error text
);

CREATE INDEX IF NOT EXISTS idx_kkt_fn ON kkt (fn_number);
CREATE INDEX IF NOT EXISTS idx_kkt_last_doc ON kkt (last_document_at);

CREATE TABLE IF NOT EXISTS shifts (
  id bigserial PRIMARY KEY,
  kkt_id bigint NOT NULL REFERENCES kkt(id) ON DELETE CASCADE,
  fn_number text NOT NULL,
  shift_number integer NOT NULL,
  open_at timestamptz,
  close_at timestamptz,
  receipt_count integer,
  raw jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kkt_id, fn_number, shift_number)
);

CREATE INDEX IF NOT EXISTS idx_shifts_kkt_period ON shifts (kkt_id, open_at);

CREATE TABLE IF NOT EXISTS documents (
  id bigserial PRIMARY KEY,
  kkt_id bigint NOT NULL REFERENCES kkt(id) ON DELETE CASCADE,
  fn_number text NOT NULL,
  shift_number integer,
  doc_type text NOT NULL,
  fd_number bigint NOT NULL,
  number_in_shift integer,
  fpd text,
  doc_datetime timestamptz NOT NULL,
  cashier text,
  taxation_system text,
  accounting_type text,
  total_kop bigint NOT NULL DEFAULT 0,
  cash_kop bigint NOT NULL DEFAULT 0,
  electronic_kop bigint NOT NULL DEFAULT 0,
  prepaid_kop bigint NOT NULL DEFAULT 0,
  postpaid_kop bigint NOT NULL DEFAULT 0,
  counterclaims_kop bigint NOT NULL DEFAULT 0,
  nds_free_kop bigint NOT NULL DEFAULT 0,
  nds0_kop bigint NOT NULL DEFAULT 0,
  nds10_kop bigint NOT NULL DEFAULT 0,
  nds20_kop bigint NOT NULL DEFAULT 0,
  nds10_calc_kop bigint NOT NULL DEFAULT 0,
  nds20_calc_kop bigint NOT NULL DEFAULT 0,
  is_receipt boolean NOT NULL DEFAULT false,
  is_correction boolean NOT NULL DEFAULT false,
  is_error boolean NOT NULL DEFAULT false,
  error_reason text,
  raw jsonb,
  document_info jsonb,
  info_loaded_at timestamptz,
  info_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kkt_id, fn_number, fd_number)
);

CREATE INDEX IF NOT EXISTS idx_documents_kkt_dt ON documents (kkt_id, doc_datetime);
CREATE INDEX IF NOT EXISTS idx_documents_kkt_shift ON documents (kkt_id, shift_number, cashier);
CREATE INDEX IF NOT EXISTS idx_documents_errors ON documents (kkt_id, is_error) WHERE is_error = true;

CREATE TABLE IF NOT EXISTS alerts (
  id bigserial PRIMARY KEY,
  kkt_id bigint NOT NULL REFERENCES kkt(id) ON DELETE CASCADE,
  alert_type text NOT NULL CHECK (alert_type IN ('offline', 'no_receipts', 'error_receipts')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  severity text NOT NULL DEFAULT 'warning' CHECK (severity IN ('info', 'warning', 'critical')),
  message text NOT NULL,
  details jsonb,
  opened_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  last_notified_at timestamptz,
  notify_count integer NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_alerts_open ON alerts (kkt_id, alert_type) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts (status, opened_at DESC);

CREATE TABLE IF NOT EXISTS sync_runs (
  id bigserial PRIMARY KEY,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'success', 'partial', 'error')),
  trigger_source text NOT NULL DEFAULT 'schedule',
  stats jsonb,
  error text
);

CREATE TABLE IF NOT EXISTS email_log (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  recipients text NOT NULL,
  subject text NOT NULL,
  body_preview text,
  status text NOT NULL CHECK (status IN ('sent', 'failed', 'disabled', 'no_alerts')),
  error text,
  alert_ids bigint[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS document_load_attempts (
  id bigserial PRIMARY KEY,
  kkt_id bigint NOT NULL REFERENCES kkt(id) ON DELETE CASCADE,
  fn_number text NOT NULL,
  fd_number bigint NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now(),
  success boolean NOT NULL,
  error text
);
