#!/bin/bash
# Manual production deployment. Do not invoke during source-only coding.
# Additive migrations are applied BEFORE the updated application is served.
set -euo pipefail
cd "$(dirname "$0")"

echo "Deploying Trosheen..."
git pull --ff-only origin main
command -v curl >/dev/null
docker compose config --quiet

# Build does not alter live containers. Postgres must be available to the migrator.
docker compose build app
docker compose up -d postgres

# Wait for PostgreSQL to accept connections before running migrations.
db_ready=0
for attempt in $(seq 1 30); do
  if docker compose exec -T postgres pg_isready -U postgres -d trosheencrafts >/dev/null 2>&1; then
    db_ready=1
    break
  fi
  sleep 2
done
if [ "$db_ready" -ne 1 ]; then
  echo "PostgreSQL did not become ready; deployment aborted." >&2
  exit 1
fi

# Abort deployment if a SQL migration fails. Real customer/R2 data is preserved.
docker compose run --rm --no-deps -T app node scripts/migrate.cjs

# Restart only after successful database migration.
docker compose up -d --remove-orphans

if ! bash scripts/check-deployment.sh; then
  docker compose logs --tail=80 app >&2
  exit 1
fi

# Resolve the current app container address even when nginx was not recreated.
docker compose exec -T nginx nginx -s reload
bash scripts/check-deployment.sh http://127.0.0.1

echo "Trosheen deployment complete."
