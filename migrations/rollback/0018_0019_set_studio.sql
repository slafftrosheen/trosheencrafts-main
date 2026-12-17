-- Run manually inside a maintenance window alongside the previous application.
-- Preserve new orders, their snapshots, all catalogue edits and the compatibility
-- trigger. The old code ignores these additive fields. No historical rows are deleted.
BEGIN;
UPDATE constructor_options c SET active=b.was_active
FROM set_studio_legacy b WHERE c.id=b.option_id AND c.key=b.option_key;
DELETE FROM _migrations WHERE name IN ('0018_set_studio.sql','0019_baltic_relief.sql');
COMMIT;
