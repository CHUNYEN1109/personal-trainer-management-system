/** "Trainer Hub" in condensed type next to a small barbell mark. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
        <rect x="2" y="11" width="20" height="2" rx="1" fill="var(--ink-soft)" />
        <rect x="5" y="4" width="4" height="16" rx="1.5" fill="var(--ink)" />
        <rect x="15" y="4" width="4" height="16" rx="1.5" fill="var(--ink)" />
      </svg>
      <span className="font-display text-[22px]">Trainer Hub</span>
    </span>
  );
}
