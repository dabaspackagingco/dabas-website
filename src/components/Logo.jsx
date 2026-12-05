export default function Logo({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M20 4 36 12v16L20 36 4 28V12z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M4 12l16 8 16-8M20 20v16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M12 8l16 8" stroke="currentColor" strokeWidth="4.5" />
    </svg>
  )
}
