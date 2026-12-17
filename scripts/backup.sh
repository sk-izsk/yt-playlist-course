#!/usr/bin/env bash
# All entry points take the same OS lock before dumping or refreshing the mirror.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
dir="${BACKUP_DIR:-$HOME/.courseit/backups}"
mkdir -p "$dir"
exec python3 scripts/backup-lock.py "$dir/.backup.lock" /bin/bash scripts/backup-run.sh
