#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="strong-alcove-9drm3"
BUCKET="strong-alcove-9drm3.firebasestorage.app"
BACKUP_DIR="backups/storage-rules"
TIMESTAMP="$(date -u +%Y%m%d_%H%M%SZ)"

mkdir -p "$BACKUP_DIR"

echo "=== 1. Checking Firebase CLI Authentication ==="
if ! firebase projects:list >/dev/null 2>&1; then
  echo "ERROR: Firebase CLI is not authenticated. Run: firebase login"
  exit 1
fi

echo "=== 2. Taking Pre-Deploy Backup Snapshot ==="
cp storage.rules "${BACKUP_DIR}/candidate_storage_${TIMESTAMP}.rules"

# Attempt to retrieve existing deployed storage rules via Firebase REST / CLI if accessible
ACCESS_TOKEN="$(firebase login:ci --no-localhost 2>/dev/null || true)"
if command -v gcloud >/dev/null 2>&1 && gcloud auth print-access-token >/dev/null 2>&1; then
  GTOKEN="$(gcloud auth print-access-token)"
  RELEASE_NAME="projects/${PROJECT_ID}/releases/firebase.storage%2F${BUCKET}"
  RULESET_JSON="$(curl -sS -H "Authorization: Bearer ${GTOKEN}" "https://firebaserules.googleapis.com/v1/${RELEASE_NAME}" || true)"
  RULESET_NAME="$(printf '%s' "$RULESET_JSON" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')||'{}'); console.log(d.rulesetName||'');" 2>/dev/null || true)"
  if [ -n "$RULESET_NAME" ]; then
    curl -sS -H "Authorization: Bearer ${GTOKEN}" "https://firebaserules.googleapis.com/v1/${RULESET_NAME}" \
      > "${BACKUP_DIR}/previous_live_storage_ruleset_${TIMESTAMP}.json"
    echo "Saved previous live Storage ruleset to ${BACKUP_DIR}/previous_live_storage_ruleset_${TIMESTAMP}.json"
  else
    echo "INFO: No active live Storage ruleset returned via Firebaserules API (bucket may not have prior custom release). Local pre-deploy snapshot saved."
  fi
else
  echo "INFO: gcloud access token unavailable; saved local pre-deploy snapshot. Before clicking Publish in Firebase Console, copy existing rules into ${BACKUP_DIR}/previous_live_storage_${TIMESTAMP}.rules."
fi

echo "=== 3. Running Static Storage Rules Check ==="
node security_pen_test.mjs >/dev/null
echo "Static Storage Rules Audit: PASSED"

echo "=== 4. Deploying storage.rules ONLY (Preserves all data & files) ==="
firebase deploy --only storage --project "$PROJECT_ID"
echo "DONE: storage.rules deployed safely to ${PROJECT_ID}."
