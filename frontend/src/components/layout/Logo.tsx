import { Link } from "react-router-dom";

export function Logo({ showWordmark = true }: { showWordmark?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 rounded-lg"
      aria-label="ConceptVerse AI home"
    >
      <span className="relative flex h-9 w-9 items-center justify-center">
        <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
          <defs>
            <linearGradient
              id="cv-logo"
              x1="4"
              y1="4"
              x2="36"
              y2="36"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#a78bfa" />
              <stop offset="1" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="11" fill="none" stroke="url(#cv-logo)" strokeWidth="2.2" />
          <ellipse
            cx="20"
            cy="20"
            rx="16"
            ry="6.5"
            fill="none"
            stroke="url(#cv-logo)"
            strokeWidth="1.1"
            opacity="0.65"
            transform="rotate(-32 20 20)"
          />
          <circle cx="20" cy="20" r="3.6" fill="url(#cv-logo)" />
          <circle cx="20" cy="9" r="2" fill="#22d3ee" />
        </svg>
        <span className="absolute inset-0 rounded-full bg-violet-500/20 blur-xl transition group-hover:bg-violet-500/30" />
      </span>
      {showWordmark ? (
        <span className="font-display text-[17px] font-semibold tracking-tight text-white">
          Concept<span className="text-violet-300">Verse</span>{" "}
          <span className="rounded border border-cyan-400/30 bg-cyan-400/10 px-1 py-0.5 align-middle text-[9px] font-bold uppercase tracking-widest text-cyan-300">
            AI
          </span>
        </span>
      ) : null}
    </Link>
  );
}
