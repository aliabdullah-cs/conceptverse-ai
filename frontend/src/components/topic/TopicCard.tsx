import { ArrowRight, Clock3, FlaskConical, Loader2 } from "lucide-react";
import { difficultyLabel } from "../../lib/utils";
import { visualizationLabel } from "../../lib/visualizations";
import type { Topic } from "../../types";
import { SubjectIcon } from "../SubjectIcon";
import { Badge, type BadgeVariant } from "../ui/Badge";

const DIFFICULTY_VARIANT: Record<string, BadgeVariant> = {
  beginner: "emerald",
  intermediate: "cyan",
  advanced: "rose",
};

export function TopicCard({
  topic,
  onLearn,
  loading = false,
}: {
  topic: Topic;
  onLearn: (topic: Topic) => void;
  loading?: boolean;
}) {
  return (
    <article className="card card-hover group flex flex-col p-5">
      <div className="mb-3 flex items-center gap-2 text-xs">
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg border"
          style={{
            borderColor: `${topic.subject.accent}44`,
            backgroundColor: `${topic.subject.accent}16`,
            color: topic.subject.accent,
          }}
        >
          <SubjectIcon icon={topic.subject.icon} className="h-3.5 w-3.5" />
        </span>
        <span className="font-medium text-mist-400">{topic.subject.name}</span>
        <span className="ml-auto">
          <Badge variant={DIFFICULTY_VARIANT[topic.difficulty] ?? "neutral"}>
            {difficultyLabel(topic.difficulty)}
          </Badge>
        </span>
      </div>

      <h3 className="font-display text-lg font-semibold leading-snug text-white">
        {topic.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-mist-400">
        {topic.description}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {topic.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[10px] text-mist-500"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-mist-500">
        <span className="inline-flex items-center gap-1">
          <FlaskConical className="h-3 w-3" aria-hidden="true" />
          {topic.visualization ? visualizationLabel(topic.visualization.key) : "Guided lesson"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-3 w-3" aria-hidden="true" />
          {topic.estimated_minutes} min
        </span>
        {topic.is_featured ? (
          <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
            Featured
          </span>
        ) : null}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <button
          type="button"
          onClick={() => onLearn(topic)}
          disabled={loading}
          className="btn-primary !px-3.5 !py-2 text-xs"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {loading ? "Building lesson…" : "Learn this topic"}
        </button>
        <span className="text-[11px] text-mist-500">Saves to your library</span>
      </div>
    </article>
  );
}
