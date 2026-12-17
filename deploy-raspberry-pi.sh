#!/bin/bash

# Native PM2 installation only. Docker Compose installations use deploy.sh.
set -euo pipefail
cd "$(dirname "$0")"
git pull --ff-only origin main
command -v pm2 >/dev/null
command -v curl >/dev/null
npm ci --include=dev --legacy-peer-deps
npm run build
npm run migrate
pm2 startOrRestart ecosystem.config.cjs --update-env
bash scripts/check-deployment.sh
pm2 save
echo "Trosheen PM2 deployment complete."
