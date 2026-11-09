import { useId, type ReactNode } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import { cn } from "../../lib/utils";

export interface LabProps {
  params: Record<string, unknown>;
  accent?: string;
}

export function LabShell({
  title,
  subtitle,
  accent = "#8b7cf6",
  controls,
  footer,
  children,
  onReset,
  className,
}: {
  title: string;
  subtitle?: string;
  accent?: string;
  controls?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  onReset?: () => void;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-850/80",
        className,
      )}
      aria-label={`${title} interactive lab`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl border"
            style={{
              borderColor: `${accent}55`,
              backgroundColor: `${accent}18`,
              color: accent,
            }}
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500">
              Interactive lab
            </p>
            <h3 className="font-display text-sm font-semibold text-white sm:text-base">{title}</h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            <span
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"
              aria-hidden="true"
            />
            Free explore
          </span>
          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-mist-400 transition hover:border-white/20 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          ) : null}
        </div>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="relative min-h-[360px] overflow-hidden bg-[#070812] sm:min-h-[420px]">
          {children}
        </div>
        {controls ? (
          <aside className="border-t border-white/[0.06] bg-ink-900/60 p-4 lg:border-l lg:border-t-0">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500">
              {subtitle ?? "Controls"}
            </p>
            <div className="space-y-4">{controls}</div>
          </aside>
        ) : null}
      </div>

      {footer ? (
        <footer className="border-t border-white/[0.06] bg-ink-900/40 px-4 py-3 text-xs leading-5 text-mist-400 sm:px-5">
          {footer}
        </footer>
      ) : null}
    </section>
  );
}

export function ParamSlider({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = "",
  accent = "#8b7cf6",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  accent?: string;
  onChange: (value: number) => void;
}) {
  const inputId = useId();

  return (
    <label className="block" htmlFor={inputId}>
      <span className="mb-1 flex items-center justify-between text-[11px] font-medium text-mist-400">
        <span>{label}</span>
        <span className="font-mono text-mist-200">
          {Number.isInteger(value) ? value : value.toFixed(2)}
          {suffix}
        </span>
      </span>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-violet-400"
        style={{ accentColor: accent }}
      />
    </label>
  );
}

export function ParamSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  const inputId = useId();

  return (
    <label className="block" htmlFor={inputId}>
      <span className="mb-1 block text-[11px] font-medium text-mist-400">{label}</span>
      <select
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="w-full rounded-lg border border-white/10 bg-ink-900 px-2.5 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ParamToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const inputId = useId();

  return (
    <label
      className="flex cursor-pointer items-center justify-between gap-3 text-[11px] font-medium text-mist-400"
      htmlFor={inputId}
    >
      <span>{label}</span>
      <span className="relative inline-flex">
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="h-5 w-9 rounded-full bg-white/10 transition peer-checked:bg-violet-500 peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-400" />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-4" />
      </span>
    </label>
  );
}

export function LabButton({
  children,
  onClick,
  active = false,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40",
        active
          ? "border-violet-400/50 bg-violet-500/20 text-violet-200"
          : "border-white/10 bg-white/[0.04] text-mist-300 hover:border-white/20 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}

export function StatLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-mist-500">{label}</span>
      <span className="font-mono text-mist-200">{value}</span>
    </div>
  );
}
