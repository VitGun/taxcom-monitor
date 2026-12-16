ALTER TABLE documents
  ADD COLUMN IF NOT EXISTS nds5_kop bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS nds7_kop bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS nds22_kop bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS nds5_calc_kop bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS nds7_calc_kop bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS nds22_calc_kop bigint NOT NULL DEFAULT 0;

UPDATE documents
SET
  nds5_kop = COALESCE((raw->>'nds5')::bigint, 0),
  nds7_kop = COALESCE((raw->>'nds7')::bigint, 0),
  nds22_kop = COALESCE((raw->>'nds22')::bigint, 0),
  nds5_calc_kop = COALESCE((raw->>'ndsC5')::bigint, 0),
  nds7_calc_kop = COALESCE((raw->>'ndsC7')::bigint, 0),
  nds22_calc_kop = COALESCE((raw->>'ndsC22')::bigint, 0)
WHERE raw IS NOT NULL
  AND (
    raw ? 'nds5' OR raw ? 'nds7' OR raw ? 'nds22' OR
    raw ? 'ndsC5' OR raw ? 'ndsC7' OR raw ? 'ndsC22'
  );
