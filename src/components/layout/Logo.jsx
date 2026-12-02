export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#9d8cff" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="none" stroke="url(#logo-g)" strokeWidth="2.5" opacity="0.55" />
      <ellipse cx="32" cy="32" rx="29" ry="10" fill="none" stroke="url(#logo-g)" strokeWidth="2" transform="rotate(-28 32 32)" />
      <path d="M32 14 L35.5 28.5 L50 32 L35.5 35.5 L32 50 L28.5 35.5 L14 32 L28.5 28.5 Z" fill="url(#logo-g)" />
    </svg>
  );
}
