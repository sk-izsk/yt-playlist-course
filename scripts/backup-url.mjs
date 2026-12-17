import { pathToFileURL } from "node:url"

export const directUrl = (input) => {
  try {
    const url = new URL(input)
    if (!["postgres:", "postgresql:"].includes(url.protocol)) {
      throw new Error()
    }
    url.hostname = url.hostname.replace(/-pooler(?=\.)/, "")
    return url.href
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL URL")
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.stdout.write(directUrl(process.env.DATABASE_URL))
  } catch {
    console.error("DATABASE_URL must be a valid PostgreSQL URL")
    process.exitCode = 1
  }
}
