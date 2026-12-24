/**
 * Where to go after login. Resolved like the browser will resolve it, because string checks miss
 * "/\\evil.com" and "/<tab>/evil.com", which browsers treat as another site.
 */
export const safeNext = (next: string | null, origin: string) => {
  try {
    const url = new URL(next ?? "/", origin)
    return url.origin === origin && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : "/"
  } catch {
    return "/"
  }
}
