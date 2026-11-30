/** Logo mark: a sun wearing tourist sunglasses. See docs/brand.md. */
export function SunMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g stroke="var(--saffron)" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI) / 6;
          const x1 = 32 + Math.cos(a) * 22;
          const y1 = 32 + Math.sin(a) * 22;
          const x2 = 32 + Math.cos(a) * 29;
          const y2 = 32 + Math.sin(a) * 29;
          return <line key={i} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} />;
        })}
      </g>
      <circle cx="32" cy="32" r="17" fill="var(--saffron)" />
      <circle cx="32" cy="32" r="17" fill="var(--sunburn)" opacity="0.35" />
      {/* sunglasses */}
      <rect x="19" y="26" width="11" height="7" rx="3" fill="var(--ink)" />
      <rect x="34" y="26" width="11" height="7" rx="3" fill="var(--ink)" />
      <path d="M30 28.5h4" stroke="var(--ink)" strokeWidth="2" />
      <path d="M26 40q6 4 12 0" stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ size = "lg" }: { size?: "lg" | "sm" }) {
  const big = size === "lg";
  return (
    <span className="inline-flex items-center gap-3">
      <SunMark className={big ? "h-12 w-12 sm:h-14 sm:w-14" : "h-8 w-8"} />
      <span className="flex flex-col leading-none">
        <span className={`font-ui uppercase tracking-[0.3em] text-muted ${big ? "text-[0.65rem] sm:text-xs" : "text-[0.55rem]"}`}>
          The
        </span>
        <span className={`font-display ${big ? "text-3xl sm:text-5xl" : "text-xl"}`}>
          <span className="italic text-maroon">Sudda</span> <span>Report</span>
        </span>
      </span>
    </span>
  );
}
