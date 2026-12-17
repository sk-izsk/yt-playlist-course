# Backups and recovery

Local backups require PostgreSQL client tools and Python 3. `make db-backup`,
the Settings button, and launchd use the same nonblocking OS lock. Each run
creates a private temporary directory, validates the complete archive, then
atomically replaces that day's dump. A failed dump leaves the last good copy
intact. A failed mirror restore leaves the validated dump available for retry.
Local dumps remain private files on the Mac; they are not uploaded.

## Encrypted off-site backups

The nightly GitHub workflow uploads only `.dump.age` files. Configure both
repository secrets before merging the workflow:

- `NEON_DATABASE_URL`: the direct PostgreSQL connection URL.
- `BACKUP_RECIPIENT`: the **public** age recipient, starting with `age1`.

Generate an identity on a trusted machine with `age-keygen -o identity.txt`.
Keep `identity.txt` outside the repository and GitHub, with a separate offline
copy. Print its public recipient with `age-keygen -y identity.txt` and save only
that public value as `BACKUP_RECIPIENT`. Never upload the identity or print it
in CI logs. Missing or invalid recipients fail the workflow without uploading
a plaintext fallback.

To restore a downloaded encrypted artifact into an empty, disposable database:

```sh
umask 077
age --decrypt -i /secure/path/identity.txt -o /private/tmp/tubewise.dump backup.dump.age
pg_restore --no-owner --no-privileges --single-transaction \
  --dbname="$ISOLATED_RESTORE_URL" /private/tmp/tubewise.dump
rm /private/tmp/tubewise.dump
```

Check course and lesson counts and inspect the restored content before using
any restored database. `make regression` exercises encryption, decryption,
restore, concurrent runs, and preservation after failed or invalid dumps using
disposable databases and keys. It requires PostgreSQL, Python 3, and `age`.

Existing plaintext artifacts are not removed by this change. Full dumps can
contain private course material, notes, password hashes, session/refresh-token
hashes, and agent-token hashes. Inspect artifact dates and access separately;
confirm a known-good private backup before any artifact cleanup or credential
rotation. Those operational actions require separate authorization.

## Deliberate import recovery

`bunx tsx scripts/recover-empty-import.ts FULL_COURSE_UUID` refetches lessons only
for a live course that currently has no lessons. Normal re-imports preserve
intentionally empty courses. This explicit recovery starts transcript fetching
after the course and lessons commit successfully.

The lesson uniqueness migration refuses to run if existing video/chapter
duplicates would conflict. Run `bunx tsx scripts/audit-lesson-duplicates.ts` to
inspect their full course/lesson UUIDs and content counts. It never removes or
rewrites content. Review repeated playlist entries and different completed
notes before choosing a repair; do not automatically discard a duplicate.
