import { createHmac } from "node:crypto"

/** Re-create the current token during grace without keeping plaintext credentials in the DB. */
export const refreshTokenFor = (sid: string, rotatedAt: number) => {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or shorter than 32 characters.")
  }
  return createHmac("sha256", secret).update(`tubewise-refresh:v1:${sid}:${rotatedAt}`).digest("base64url")
}
