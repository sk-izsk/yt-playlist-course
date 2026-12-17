#!/usr/bin/env bash
# Actions only receives the public age recipient; the private identity stays offline.
set -euo pipefail
umask 077
test -n "${BACKUP_RECIPIENT:-}" || { echo "Set BACKUP_RECIPIENT to your public age recipient" >&2; exit 1; }
test "$#" -eq 2 || { echo "usage: backup-encrypt.sh input.dump output.dump.age" >&2; exit 1; }
pg_restore --no-owner --no-privileges --file=/dev/null "$1"
partial="$(mktemp "$2.XXXXXXXX")"
trap 'rm -f "$partial"' EXIT
age --encrypt --recipient "$BACKUP_RECIPIENT" --output "$partial" "$1"
mv "$partial" "$2"
