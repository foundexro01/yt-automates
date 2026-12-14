export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8.4" stroke="currentColor" strokeWidth="1.4" />
        <path d="M12 3.4v2M12 18.6v2M3.4 12h2M18.6 12h2" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M12 6.2l1.7 4.1 4.1 1.7-4.1 1.7L12 17.8l-1.7-4.1L6.2 12l4.1-1.7L12 6.2z"
          fill="currentColor"
        />
        <circle cx="12" cy="12" r="1.1" fill="var(--paper-2)" />
      </svg>
    </span>
  );
}

export function Compass({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" aria-hidden="true">
      <circle cx="100" cy="100" r="78" stroke="var(--ink)" strokeWidth="1.2" strokeDasharray="2 5" />
      <circle cx="100" cy="100" r="58" stroke="var(--ink)" strokeWidth="1" opacity=".55" />
      <path d="M100 18v164M18 100h164" stroke="var(--ink)" strokeWidth="1" opacity=".4" />
      <path d="M100 34l12 66-12 66-12-66 12-66z" fill="var(--ink)" opacity=".75" />
      <path d="M34 100l66-12 66 12-66 12-66-12z" fill="var(--ink)" opacity=".45" />
      <path d="M100 60l7 33 33 7-33 7-7 33-7-33-33-7 33-7 7-33z" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1" />
      <circle cx="100" cy="100" r="4" fill="var(--terra)" />
      <text x="100" y="12" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-2)">
        N
      </text>
      <text x="188" y="103" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-2)">
        E
      </text>
      <text x="100" y="196" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-2)">
        S
      </text>
      <text x="12" y="103" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-2)">
        W
      </text>
    </svg>
  );
}
