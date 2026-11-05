import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "#8b7cf6",
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={cn("card flex items-start gap-3 p-4 sm:p-5", className)}>
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
        style={{
          borderColor: `${accent}44`,
          backgroundColor: `${accent}16`,
          color: accent,
        }}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
          {label}
        </p>
        <p className="mt-1 font-display text-2xl font-semibold leading-none text-white">
          {value}
        </p>
        {hint ? <p className="mt-1.5 text-[11px] leading-4 text-mist-500">{hint}</p> : null}
      </div>
    </div>
  );
}
