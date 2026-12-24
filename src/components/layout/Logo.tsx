/** A cassette with two reels: the app's mark. app/icon.svg is the same drawing. */
export const Logo = ({ size = 30 }: { size?: number }) => (
  <svg width={size} height={(size * 22) / 32} viewBox="0 0 32 22" aria-hidden>
    <rect width="32" height="22" rx="3" fill="var(--signal)" />
    <path d="M4 3h24v13H4z" fill="#fff" />
    <rect x="7" y="7" width="18" height="7" rx="3.5" fill="var(--dark)" />
    {[11.5, 20.5].map((x) => (
      <circle key={x} cx={x} cy="10.5" r="2.1" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="1.3 .9" />
    ))}
    <path d="M9 22l1.5-3.5h11L23 22z" fill="var(--dark)" />
  </svg>
)
