/** Mark: a bill slip with a scanner line (teal) and a "checked" badge (amber). Matches src/app/icon.svg. */
export function LogoMark({ size = 32, onDark = false }: { size?: number; onDark?: boolean }) {
  const bg = onDark ? "#ffffff" : "#0f1e2e";
  const slip = onDark ? "#0f1e2e" : "#ffffff";
  const line = onDark ? "#ffffff" : "#0f1e2e";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill={bg} />
      <path d="M18 12h28v36l-3.5-4.5L39 48l-3.5-4.5L32 48l-3.5-4.5L25 48l-3.5-4.5L18 48Z" fill={slip} />
      <rect x="23" y="18" width="18" height="3.2" rx="1.6" fill={line} />
      <rect x="23" y="25" width="12" height="3.2" rx="1.6" fill={line} />
      <rect x="12" y="32" width="40" height="3.6" rx="1.8" fill="#0b7a75" />
      <circle cx="47" cy="47" r="9.5" fill="#f2a93b" stroke={bg} strokeWidth="3" />
      <path d="M42.8 47.2l3 3 5.2-6" stroke="#0f1e2e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ size = 28, onDark = false, className = "" }: { size?: number; onDark?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-display font-semibold tracking-tight ${className}`}>
      <LogoMark size={size} onDark={onDark} />
      <span style={{ fontSize: size * 0.7 }}>
        Bill<span className={onDark ? "text-signal" : "text-brand"}>Track</span>
      </span>
    </span>
  );
}
