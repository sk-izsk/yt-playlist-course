import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { mkdtemp, mkdir, readFile, writeFile, readdir } from "node:fs/promises"
import path from "node:path"
import { promisify } from "node:util"
import { pool } from "@/server/db/client"

const run = promisify(execFile)

export const checkBackups = async () => {
  const work = await mkdtemp(path.join(process.env.TUBEWISE_TEST_WORK!, "backups-"))
  const bin = path.join(work, "bin")
  await mkdir(bin)
  const realDump = (await run("which", ["pg_dump"])).stdout.trim()
  const env = {
    ...process.env,
    BACKUP_DIR: work,
    LOCAL_DATABASE_URL: "",
    PGSSLROOTCERT: "",
    PATH: `${bin}:${process.env.PATH}`,
  }
  const backup = () => run("bash", ["scripts/backup.sh"], { env })
  await backup()
  const dumpName = (await readdir(work)).find((name) => name.endsWith(".dump"))!
  const dump = path.join(work, dumpName)
  const good = await readFile(dump)
  await writeFile(path.join(bin, "pg_dump"), "#!/bin/bash\nexit 1\n", { mode: 0o700 })
  await assert.rejects(backup())
  assert.deepEqual(await readFile(dump), good, "Failed dump preserves the previous backup")
  await writeFile(
    path.join(bin, "pg_dump"),
    `#!/bin/bash
for arg in "$@"; do
  case "$arg" in --file=*) printf 'invalid' > "\${arg#--file=}" ;; esac
done
`,
    { mode: 0o700 },
  )
  await assert.rejects(backup())
  assert.deepEqual(await readFile(dump), good, "Invalid archive must never replace a good backup")
  await writeFile(
    path.join(bin, "pg_dump"),
    `#!/bin/bash
touch "$BACKUP_DIR/started"
sleep 1
exec "${realDump}" "$@"
`,
    { mode: 0o700 },
  )
  const first = backup()
  while (!(await readdir(work)).includes("started")) {
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  await assert.rejects(backup(), /Another backup is running/)
  await first
  assert(
    !(await readdir(work, { withFileTypes: true })).some(
      (file) => file.isDirectory() && file.name.startsWith(".backup."),
    ),
  )

  const beforeInterruption = await readFile(dump)
  await assert.rejects(run("bash", ["scripts/backup.sh"], { env, timeout: 200 }))
  assert.deepEqual(await readFile(dump), beforeInterruption, "Interrupted backup preserves the published dump")
  await backup()

  const identity = path.join(work, "identity")
  await run("age-keygen", ["-o", identity])
  const recipient = (await run("age-keygen", ["-y", identity])).stdout.trim()
  const encrypted = `${dump}.age`
  await run("bash", ["scripts/backup-encrypt.sh", dump, encrypted], { env: { ...env, BACKUP_RECIPIENT: recipient } })
  await assert.rejects(run("pg_restore", ["--list", encrypted]), "An artifact alone must not reveal DB contents")
  const decrypted = path.join(work, "decrypted.dump")
  await run("age", ["--decrypt", "-i", identity, "-o", decrypted, encrypted])
  assert.deepEqual(await readFile(decrypted), await readFile(dump))
  await pool.query("CREATE DATABASE tubewise_restore")
  const restoreUrl = new URL(process.env.DATABASE_URL!)
  restoreUrl.pathname = "/tubewise_restore"
  await run("pg_restore", [
    "--no-owner",
    "--no-privileges",
    "--single-transaction",
    `--dbname=${restoreUrl}`,
    decrypted,
  ])
  const restored = await run("psql", [restoreUrl.href, "-Atc", "select count(*) from courses"])
  assert.equal(Number(restored.stdout.trim()), Number((await pool.query("select count(*) from courses")).rows[0].count))
  await assert.rejects(
    run("bash", ["scripts/backup-encrypt.sh", dump, encrypted], { env: { ...env, BACKUP_RECIPIENT: "invalid" } }),
  )
  await run("age", ["--decrypt", "-i", identity, "-o", path.join(work, "after-failure.dump"), encrypted])
  console.log("backup locking, failed/invalid dumps, encryption and isolated restore ok")
}
