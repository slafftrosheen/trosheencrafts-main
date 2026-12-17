-- Builder document and order snapshots. 0019 seeds the document once.
CREATE TABLE IF NOT EXISTS set_studio (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL CHECK (jsonb_typeof(value)='object'),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Older installs had this table from schema push alone. The R2 inventory
-- still reads image_url to protect referenced legacy media.
CREATE TABLE IF NOT EXISTS constructor_options (
  id SERIAL PRIMARY KEY, type TEXT NOT NULL, key TEXT UNIQUE NOT NULL,
  name_translations JSONB NOT NULL, price NUMERIC(10,2) NOT NULL DEFAULT 0,
  color TEXT, border TEXT, image_url TEXT, desc_translations JSONB,
  active BOOLEAN DEFAULT true, sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT now(), updated_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS set_studio_legacy (
  option_id INTEGER PRIMARY KEY,
  option_key TEXT NOT NULL,
  was_active BOOLEAN NOT NULL
);
INSERT INTO set_studio_legacy(option_id,option_key,was_active)
SELECT id,key,active FROM constructor_options WHERE active IS TRUE
ON CONFLICT DO NOTHING;
UPDATE constructor_options SET active=false WHERE active IS TRUE;

ALTER TABLE orders ADD COLUMN IF NOT EXISTS request_only BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS set_configuration JSONB;
CREATE INDEX IF NOT EXISTS orders_open_requests ON orders(created_at) WHERE request_only AND status='pending';

-- 0001 left required columns on SQL-created databases. Retain their constraints
-- and values for older reports. jsonb_populate_record ignores absent columns
-- on installations created from the newer ORM schema.
CREATE OR REPLACE FUNCTION trosheen_fill_order_fields() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  row_data JSONB := to_jsonb(NEW);
BEGIN
  NEW := jsonb_populate_record(NEW, jsonb_build_object(
    'customer_email', COALESCE(row_data->>'customer_email', NEW.shipping_address->>'email'),
    'customer_name', COALESCE(row_data->>'customer_name', NEW.shipping_address->>'name'),
    'order_number', COALESCE(row_data->>'order_number', 'TS-' || NEW.id::text),
    'subtotal', COALESCE(row_data->>'subtotal', NEW.total_amount::text),
    'total', COALESCE(row_data->>'total', NEW.total_amount::text)
  ));
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trosheen_order_fields ON orders;
CREATE TRIGGER trosheen_order_fields BEFORE INSERT ON orders
FOR EACH ROW EXECUTE FUNCTION trosheen_fill_order_fields();
