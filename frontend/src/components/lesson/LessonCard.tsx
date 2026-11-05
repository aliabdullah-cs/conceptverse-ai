import {
  Bookmark,
  BookmarkCheck,
  BookmarkMinus,
  Clock3,
  FlaskConical,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn, difficultyLabel, relativeDate } from "../../lib/utils";
import { visualizationLabel } from "../../lib/visualizations";
import type { LessonListItem } from "../../types";
import { Badge, type BadgeVariant } from "../ui/Badge";

const DIFFICULTY_VARIANT: Record<string, BadgeVariant> = {
  beginner: "emerald",
  intermediate: "cyan",
  advanced: "rose",
};

export function LessonCard({
  lesson,
  onDelete,
  onUnsave,
  className,
}: {
  lesson: LessonListItem;
  onDelete?: (lesson: LessonListItem) => void;
  onUnsave?: (lesson: LessonListItem) => void;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "card card-hover group relative flex flex-col overflow-hidden p-5",
        className,
      )}
    >
      <Link
        to={`/lessons/${lesson.id}`}
        className="flex flex-1 flex-col rounded-xl"
        aria-label={`Open lesson: ${lesson.title}`}
      >
        <div className="mb-3 flex items-center gap-2 text-xs">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: lesson.subject_accent }}
            aria-hidden="true"
          />
          <span className="font-medium text-mist-400">{lesson.subject_name}</span>
          <span className="ml-auto">
            <Badge variant={DIFFICULTY_VARIANT[lesson.difficulty] ?? "neutral"}>
              {difficultyLabel(lesson.difficulty)}
            </Badge>
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold leading-snug text-white transition group-hover:text-violet-200">
          {lesson.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-mist-400">
          {lesson.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-mist-500">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            {visualizationLabel(lesson.visualization_key)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            {lesson.estimated_minutes} min
          </span>
          <span className="inline-flex items-center gap-1">
            {lesson.provider === "openai" ? (
              <Sparkles className="h-3 w-3 text-cyan-400" aria-hidden="true" />
            ) : (
              <FlaskConical className="h-3 w-3" aria-hidden="true" />
            )}
            {lesson.provider === "openai" ? "AI generated" : "Curated"}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-center gap-3 text-xs">
            {lesson.best_score !== null ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                Best {lesson.best_score}%
              </span>
            ) : (
              <span className="text-mist-500">No quiz attempt yet</span>
            )}
            <span className="text-mist-600">{relativeDate(lesson.created_at)}</span>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs",
              lesson.saved ? "text-violet-300" : "text-mist-500",
            )}
          >
            {lesson.saved ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="sr-only">{lesson.saved ? "Saved" : "Not saved"}</span>
          </span>
        </div>
      </Link>

      {onUnsave ? (
        <button
          type="button"
          onClick={() => onUnsave(lesson)}
          className="absolute right-3 top-3 rounded-lg border border-white/10 bg-ink-900/90 p-1.5 text-mist-400 opacity-0 transition hover:border-amber-400/30 hover:text-amber-300 focus-visible:opacity-100 group-hover:opacity-100"
          aria-label={`Remove ${lesson.title} from your library`}
        >
          <BookmarkMinus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : onDelete ? (
        <button
          type="button"
          onClick={() => onDelete(lesson)}
          className="absolute right-3 top-3 rounded-lg border border-white/10 bg-ink-900/90 p-1.5 text-mist-400 opacity-0 transition hover:border-rose-400/30 hover:text-rose-300 focus-visible:opacity-100 group-hover:opacity-100"
          aria-label={`Delete lesson ${lesson.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </article>
  );
}
