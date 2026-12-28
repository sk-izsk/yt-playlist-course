/** The train that marks where you are, drawn around its own centre and facing right. Goes inside an <svg>. */
export const Train = () => (
  <>
    <rect x="-17" y="-9.5" width="34" height="19" rx="8" fill="var(--ink)" stroke="var(--paper)" strokeWidth="2.5" />
    <circle cx="9" r="3" fill="var(--signal)" />
  </>
)
