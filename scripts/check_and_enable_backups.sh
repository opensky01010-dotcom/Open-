#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="strong-alcove-9drm3"
DATABASE_ID="ai-studio-livejobandroidst-23d8e60a-bf71-491c-9f2b-bb684bd9c00b"

echo "=== Live Job App — Firestore PITR & Scheduled Backups Check ==="
echo "Project : ${PROJECT_ID}"
echo "Database: ${DATABASE_ID}"
echo ""

if ! command -v gcloud >/dev/null 2>&1; then
  echo "ERROR: Google Cloud CLI (gcloud) is not installed on this machine."
  echo "Use Firebase Console -> Firestore -> Backups / Settings (see Hindi Launch Guide)."
  exit 1
fi

if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
  echo "ERROR: No active gcloud account. Run: gcloud auth login"
  exit 1
fi

echo "--- 1. Checking Firestore Database & PITR Status ---"
DB_INFO="$(gcloud firestore databases describe --project="${PROJECT_ID}" --database="${DATABASE_ID}" --format=json)"
printf '%s\n' "$DB_INFO" | node -e "
  const d = JSON.parse(require('fs').readFileSync(0,'utf8'));
  console.log('Edition / Type:', d.type || 'unknown');
  console.log('Location:', d.locationId || 'unknown');
  console.log('PITR Status (pointInTimeRecoveryEnablement):', d.pointInTimeRecoveryEnablement || 'UNKNOWN');
  console.log('Delete Protection:', d.deleteProtectionState || 'UNKNOWN');
"

echo ""
echo "--- 2. Checking Existing Firestore Backup Schedules ---"
gcloud firestore backups schedules list \
  --project="${PROJECT_ID}" \
  --database="${DATABASE_ID}" \
  --format="table(name,retention,recurrence)" || true

if [ "${1:-}" = "--enable" ]; then
  echo ""
  echo "=== Enabling PITR, Delete Protection & Daily/Weekly Scheduled Backups ==="
  gcloud firestore databases update \
    --project="${PROJECT_ID}" \
    --database="${DATABASE_ID}" \
    --enable-pitr \
    --enable-delete-protection

  # Daily backup retained for 7 days
  gcloud firestore backups schedules create \
    --project="${PROJECT_ID}" \
    --database="${DATABASE_ID}" \
    --recurrence=daily \
    --retention=7d

  # Weekly backup retained for 14 weeks (~98 days)
  gcloud firestore backups schedules create \
    --project="${PROJECT_ID}" \
    --database="${DATABASE_ID}" \
    --recurrence=weekly \
    --retention=14w \
    --day-of-week=SUN

  echo "SUCCESS: PITR, Delete Protection, Daily (7d), and Weekly (14w) backups enabled cleanly."
else
  echo ""
  echo "Dry check complete. To enable PITR + Daily (7d) + Weekly (14w) backups automatically, run:"
  echo "  bash scripts/check_and_enable_backups.sh --enable"
fi
