import { FlaskConical } from "lucide-react";

export function LabSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-850/80"
      role="status"
      aria-label="Loading interactive lab"
      aria-busy="true"
    >
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3 sm:px-5">
        <span className="h-9 w-9 animate-pulse rounded-xl bg-white/[0.06]" aria-hidden="true" />
        <div className="space-y-1.5">
          <div className="h-2 w-20 animate-pulse rounded bg-white/[0.07]" />
          <div className="h-3 w-36 animate-pulse rounded bg-white/[0.09]" />
        </div>
      </div>
      <div className="flex min-h-[360px] items-center justify-center bg-[#070812] sm:min-h-[420px]">
        <p className="inline-flex items-center gap-2 text-xs text-mist-500">
          <FlaskConical className="h-4 w-4 animate-pulse text-violet-300" aria-hidden="true" />
          Preparing the interactive lab…
        </p>
      </div>
    </div>
  );
}
