#!/usr/bin/env bash
# Invoked under backup-lock.py by backup.sh. Never invoke this worker directly.
set -euo pipefail
umask 077
export PGCONNECT_TIMEOUT=5
env_val() { grep -E "^$1=" .env.local 2>/dev/null | head -1 | cut -d= -f2- | tr -d '"' || true; }
export DATABASE_URL="${DATABASE_URL:-$(env_val DATABASE_URL)}"
local_url="${LOCAL_DATABASE_URL-$(env_val LOCAL_DATABASE_URL)}"
dir="${BACKUP_DIR:-$HOME/.courseit/backups}"
keep="${KEEP:-14}"
[[ "$keep" =~ ^[1-9][0-9]*$ ]] || { echo "KEEP must be a positive integer" >&2; exit 1; }
direct="$(node scripts/backup-url.mjs)"
work="$(mktemp -d "$dir/.backup.XXXXXXXX")"
trap 'rm -rf "$work"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
out="$dir/tubewise-$(date +%F).dump"

# Read every archive entry before replacing a good dump.
# An explicitly empty override supports local sources that do not speak TLS.
PGSSLROOTCERT="${PGSSLROOTCERT-system}" pg_dump --format=custom --no-owner --no-privileges --dbname="$direct" --file="$work/db.dump"
pg_restore --no-owner --no-privileges --file=/dev/null "$work/db.dump"
mv "$work/db.dump" "$out"
ls -1t "$dir"/tubewise-*.dump | tail -n +"$((keep + 1))" | while read -r old; do rm -f "$old"; done
echo "$(date '+%F %T') saved validated dump $(basename "$out")"

if [ -n "$local_url" ]; then
  if ! psql --dbname="$local_url" --no-psqlrc --command='SELECT 1' >/dev/null; then
    echo "Dump saved; local mirror unavailable. In Settings, click Start local database, then retry Back up now." >&2
    exit 1
  fi
  pg_restore --clean --if-exists --no-owner --no-privileges --single-transaction --dbname="$local_url" "$out"
  echo "$(date '+%F %T') mirrored into the local backup database"
fi
