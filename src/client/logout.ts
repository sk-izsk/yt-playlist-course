import { api } from "./api"

export const logout = async () => {
  await api.logout().catch(() => {}) // cookies are cleared server-side; go home either way
  // Home, as a visitor. Full load on purpose: drops the logged-out user's cached queries.
  window.location.assign("/")
}
