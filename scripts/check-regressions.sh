#!/usr/bin/env bash
# All databases, keys and dump files created here are disposable fixtures.
set -euo pipefail
for tool in initdb pg_ctl pg_dump pg_restore psql python3 age age-keygen; do
  command -v "$tool" >/dev/null || { echo "Install $tool before make regression" >&2; exit 1; }
done
work="$(mktemp -d "${TMPDIR:-/tmp}/tubewise-regression.XXXXXXXX")"
cleanup() {
  pg_ctl -D "$work/pg" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$work"
}
trap cleanup EXIT
port="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()')"
initdb -D "$work/pg" --auth=trust --no-locale --encoding=UTF8 -U tubewise_test >/dev/null
pg_ctl -D "$work/pg" -l "$work/postgres.log" -o "-k $work -p $port -h 127.0.0.1" start >/dev/null
url="postgresql://tubewise_test@127.0.0.1:$port/postgres"
psql "$url" -q -c 'CREATE DATABASE tubewise_regression' >/dev/null
url="postgresql://tubewise_test@127.0.0.1:$port/tubewise_regression"
env DATABASE_URL="$url" LOCAL_DATABASE_URL="$url" VERCEL= JWT_SECRET=fixture-only-secret-at-least-32-characters \
  TUBEWISE_TEST_DATABASE=1 TUBEWISE_TEST_WORK="$work" bunx tsx scripts/regression/index.ts
