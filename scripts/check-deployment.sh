#!/bin/bash
# Probe the actual database-backed route as well as the process heartbeat.
set -euo pipefail
base=${1:-http://127.0.0.1:5000}
probe() {
  local response
  response=$(curl -fsS --max-time 5 "$base/api/$1") || return 1
  grep -Eq "$2" <<< "$response"
}
for attempt in {1..30}; do
  if probe health '"status"[[:space:]]*:[[:space:]]*"ok"' &&
     probe constructor-options '"enabled"[[:space:]]*:[[:space:]]*(true|false)'; then
    echo "Trosheen health and catalogue checks passed at $base."
    exit 0
  fi
  sleep 2
done
echo "Deployment failed. Check the app, SQL migrations and catalogue at $base." >&2
exit 1
