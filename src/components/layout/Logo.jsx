/** Original lowercase wordmark, drawn as monoline strokes with a clay full stop. */
export default function Logo({ className = 'h-7', title = 'sbek' }) {
  return (
    <svg viewBox="0 0 134 54" className={`w-auto ${className}`} role="img" aria-label={title} fill="none" stroke="currentColor" strokeWidth="4.6">
      <path d="M21.5 26.5C19.8 23.4 16.9 22 13.2 22C8.4 22 5.2 24.6 5.2 28.3C5.2 36.6 22.4 32.8 22.4 41.4C22.4 45.4 18.7 48 13.6 48C9.3 48 5.9 46.2 4.4 43" />
      <path d="M33 4V48" />
      <circle cx="46" cy="35" r="13" />
      <path d="M67 35H93A13 13 0 1 0 89.5 43.9" />
      <path d="M103 4V48M120.5 22L104 37.5M110.5 32L122 48" />
      <circle cx="130.2" cy="45.4" r="3.6" fill="var(--color-clay)" stroke="none" />
    </svg>
  );
}
