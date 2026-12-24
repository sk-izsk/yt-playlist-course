/** A course as a route with one stop to go: the app's mark. app/icon.svg is the same drawing. */
export const Logo = ({ size = 30 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
    <rect width="32" height="32" rx="8" fill="var(--dark)" />
    <path
      d="M7 10h13a5.5 5.5 0 0 1 0 11h-6"
      fill="none"
      stroke="var(--signal)"
      strokeWidth="4"
      strokeLinecap="round"
      pathLength="1"
    />
    <circle cx="10" cy="21" r="3.5" fill="#fff" />
  </svg>
)
