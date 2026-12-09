/** Logo de la app: un ojo con el degradado de marca. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" aria-hidden>
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1a1230" />
          <stop offset="1" stopColor="#07070b" />
        </linearGradient>
        <linearGradient id="logo-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="0.55" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect x="32" y="32" width="960" height="960" rx="220" fill="url(#logo-bg)" />
      <rect x="32" y="32" width="960" height="960" rx="220" fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="16" />
      <path
        d="M192 512c84-150 192-224 320-224s236 74 320 224c-84 150-192 224-320 224s-236-74-320-224z"
        fill="none"
        stroke="url(#logo-brand)"
        strokeWidth="64"
        strokeLinejoin="round"
      />
      <circle cx="512" cy="512" r="104" fill="url(#logo-brand)" />
      <circle cx="548" cy="474" r="30" fill="#fff" fillOpacity="0.85" />
    </svg>
  );
}
