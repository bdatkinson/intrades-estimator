-- Enums
CREATE TYPE assumption_status AS ENUM ('DIAGNOSTIC', 'CONFIRMED', 'REVISED', 'REPLACED');
CREATE TYPE job_estimate_status AS ENUM ('OPEN', 'QUOTED', 'CLOSED', 'ABANDONED');

-- User profiles (anonymous-first)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  local_id TEXT UNIQUE NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Symptom briefs (seeded Graveyard)
CREATE TABLE IF NOT EXISTS symptom_briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  symptom_name TEXT NOT NULL,
  customer_phrasings TEXT[] NOT NULL DEFAULT '{}',
  trade_area TEXT NOT NULL DEFAULT 'general',
  naive_first_assumption TEXT NOT NULL,
  assumptions_that_proved_false JSONB NOT NULL DEFAULT '[]',
  risks_that_materialized JSONB NOT NULL DEFAULT '[]',
  the_iceberg TEXT NOT NULL,
  confirm_before_you_quote TEXT[] NOT NULL DEFAULT '{}',
  scope_commonly_omitted TEXT[] NOT NULL DEFAULT '{}',
  diagnostic_questions TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS symptom_briefs_phrasings_gin ON symptom_briefs USING GIN(customer_phrasings);

-- Job estimates
CREATE TABLE IF NOT EXISTS job_estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  customer_description TEXT NOT NULL,
  status job_estimate_status NOT NULL DEFAULT 'OPEN',
  target_margin_percent NUMERIC(5,2) NOT NULL DEFAULT 30.0,
  selling_price_low NUMERIC(10,2),
  selling_price_likely NUMERIC(10,2),
  selling_price_high NUMERIC(10,2),
  matched_brief_id UUID REFERENCES symptom_briefs(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Assumptions (atoms — inverted tree root)
CREATE TABLE IF NOT EXISTS assumptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES job_estimates(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  status assumption_status NOT NULL DEFAULT 'DIAGNOSTIC',
  is_initial_diagnostic BOOLEAN NOT NULL DEFAULT false,
  confirmation_note TEXT,
  confirmation_word_count INT GENERATED ALWAYS AS (
    CASE WHEN confirmation_note IS NULL THEN 0
    ELSE array_length(string_to_array(trim(confirmation_note), ' '), 1) END
  ) STORED,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Line items (leaves — only under CONFIRMED assumptions)
CREATE TABLE IF NOT EXISTS line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assumption_id UUID NOT NULL REFERENCES assumptions(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity_low NUMERIC(10,3) NOT NULL DEFAULT 1,
  quantity_likely NUMERIC(10,3) NOT NULL DEFAULT 1,
  quantity_high NUMERIC(10,3) NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT 'each',
  material_cost_low NUMERIC(10,2) NOT NULL DEFAULT 0,
  material_cost_likely NUMERIC(10,2) NOT NULL DEFAULT 0,
  material_cost_high NUMERIC(10,2) NOT NULL DEFAULT 0,
  labor_hours_low NUMERIC(8,2) NOT NULL DEFAULT 0,
  labor_hours_likely NUMERIC(8,2) NOT NULL DEFAULT 0,
  labor_hours_high NUMERIC(8,2) NOT NULL DEFAULT 0,
  labor_rate NUMERIC(8,2) NOT NULL DEFAULT 45.0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Risks
CREATE TABLE IF NOT EXISTS risks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES job_estimates(id) ON DELETE CASCADE,
  assumption_id UUID REFERENCES assumptions(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  consequence TEXT NOT NULL,
  estimated_cost_impact NUMERIC(10,2),
  did_materialize BOOLEAN,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Job post-mortems
CREATE TABLE IF NOT EXISTS job_postmortems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL UNIQUE REFERENCES job_estimates(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
  assumption_outcomes JSONB NOT NULL DEFAULT '[]',
  risk_outcomes JSONB NOT NULL DEFAULT '[]',
  unknown_unknown_notes TEXT,
  foresight_score NUMERIC(5,2),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- TRIGGER: Block line_items if assumption not CONFIRMED
CREATE OR REPLACE FUNCTION check_line_item_assumption_status()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT status FROM assumptions WHERE id = NEW.assumption_id) != 'CONFIRMED' THEN
    RAISE EXCEPTION 'Cannot add line items to assumption that is not CONFIRMED. Current status: %',
      (SELECT status FROM assumptions WHERE id = NEW.assumption_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS line_item_assumption_status_check ON line_items;
CREATE TRIGGER line_item_assumption_status_check
  BEFORE INSERT OR UPDATE ON line_items
  FOR EACH ROW EXECUTE FUNCTION check_line_item_assumption_status();

-- TRIGGER: Block price columns unless >=1 CONFIRMED assumption
CREATE OR REPLACE FUNCTION check_price_gate()
RETURNS TRIGGER AS $$
DECLARE confirmed_count INT;
BEGIN
  IF NEW.selling_price_likely IS NOT NULL THEN
    SELECT COUNT(*) INTO confirmed_count FROM assumptions
      WHERE job_id = NEW.id AND status = 'CONFIRMED';
    IF confirmed_count = 0 THEN
      RAISE EXCEPTION 'Cannot set price: job has no confirmed assumptions';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS price_gate_check ON job_estimates;
CREATE TRIGGER price_gate_check
  BEFORE INSERT OR UPDATE ON job_estimates
  FOR EACH ROW EXECUTE FUNCTION check_price_gate();

-- RPC: Get estimate gate status
CREATE OR REPLACE FUNCTION get_estimate_gate(p_job_id UUID)
RETURNS JSON AS $$
DECLARE
  confirmed_count INT;
  total_count INT;
BEGIN
  SELECT COUNT(*) INTO confirmed_count FROM assumptions
    WHERE job_id = p_job_id AND status = 'CONFIRMED';
  SELECT COUNT(*) INTO total_count FROM assumptions WHERE job_id = p_job_id;
  RETURN json_build_object(
    'can_price', confirmed_count > 0,
    'confirmed_count', confirmed_count,
    'total_count', total_count
  );
END;
$$ LANGUAGE plpgsql;

-- RPC: Match symptom briefs by keyword
CREATE OR REPLACE FUNCTION match_symptom_briefs(search_words TEXT[])
RETURNS SETOF symptom_briefs AS $$
  SELECT * FROM symptom_briefs
  WHERE customer_phrasings && search_words
     OR EXISTS (
       SELECT 1 FROM unnest(customer_phrasings) p
       WHERE p ILIKE ANY(SELECT '%' || w || '%' FROM unnest(search_words) w)
     )
  LIMIT 3;
$$ LANGUAGE sql;
