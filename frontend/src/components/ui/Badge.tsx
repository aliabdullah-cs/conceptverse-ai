import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

const VARIANTS = {
  violet: "border-violet-400/30 bg-violet-500/10 text-violet-300",
  cyan: "border-cyan-400/30 bg-cyan-500/10 text-cyan-300",
  rose: "border-rose-400/30 bg-rose-500/10 text-rose-300",
  amber: "border-amber-400/30 bg-amber-500/10 text-amber-300",
  emerald: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
  neutral: "border-white/10 bg-white/[0.04] text-mist-300",
} as const;

export type BadgeVariant = keyof typeof VARIANTS;

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
