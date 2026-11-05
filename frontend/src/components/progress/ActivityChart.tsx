import type { ActivityDay } from "../../types";

export function ActivityChart({ days }: { days: ActivityDay[] }) {
  const max = Math.max(1, ...days.map((day) => day.count));
  const total = days.reduce((sum, day) => sum + day.count, 0);

  return (
    <div
      className="flex h-40 items-end gap-2 sm:gap-3"
      role="img"
      aria-label={`Activity over the last seven days: ${days
        .map((day) => `${day.label} ${day.count}`)
        .join(", ")}. Total ${total}.`}
    >
      {days.map((day) => {
        const height = day.count === 0 ? 4 : Math.max(10, (day.count / max) * 100);
        return (
          <div key={day.date} className="flex flex-1 flex-col items-center justify-end gap-2">
            <span className="font-mono text-[10px] text-mist-500">{day.count || ""}</span>
            <div className="flex h-full w-full items-end">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-violet-600/60 to-cyan-400/70 transition-all duration-500"
                style={{ height: `${height}%` }}
                title={`${day.label}: ${day.count} ${day.count === 1 ? "activity" : "activities"}`}
              />
            </div>
            <span className="text-[10px] font-medium uppercase tracking-wider text-mist-500">
              {day.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
