import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  LineChart,
  Target,
  Trophy,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ActivityChart } from "../components/progress/ActivityChart";
import { EmptyState } from "../components/ui/EmptyState";
import { ProgressRing } from "../components/ui/ProgressRing";
import { PageLoader } from "../components/ui/Spinner";
import { StatCard } from "../components/ui/StatCard";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { api, getErrorMessage } from "../lib/api";
import { relativeDate } from "../lib/utils";
import type { ProgressSummary } from "../types";

export function ProgressPage() {
  useDocumentTitle("Progress");
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get<ProgressSummary>("/progress/");
      setProgress(response.data);
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !progress) return <PageLoader label="Building your progress report…" />;

  if (error && !progress) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="card p-8 text-center">
          <p className="text-sm font-semibold text-rose-300">Could not load your progress</p>
          <p className="mt-2 text-sm text-mist-400">{error}</p>
          <button type="button" onClick={() => void load()} className="btn-primary mt-5">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!progress) return null;

  const weeklyTotal = progress.weekly_activity.reduce((sum, day) => sum + day.count, 0);
  const peak = progress.weekly_activity.reduce((max, day) => Math.max(max, day.count), 0);

  const milestones = [
    {
      title: "Generate your first lesson",
      detail: "A structured lesson with a matching lab",
      done: progress.lessons >= 1,
    },
    {
      title: "Explore three topics",
      detail: "Breadth across the catalog",
      done: progress.topics_explored >= 3,
    },
    {
      title: "Complete a quiz",
      detail: "Instant scoring with explanations",
      done: progress.quizzes_taken >= 1,
    },
    {
      title: "Take five quiz attempts",
      detail: "Practice compounds understanding",
      done: progress.quizzes_taken >= 5,
    },
    {
      title: "Reach an 80% average",
      detail: "Across every scored attempt",
      done: progress.quizzes_taken > 0 && progress.average_score >= 80,
    },
    {
      title: "Keep a three-day streak",
      detail: "One lesson or quiz a day",
      done: progress.streak_days >= 3,
    },
    {
      title: "Study all three subjects",
      detail: "Computer science, math, and physics",
      done: progress.subjects.length >= 3,
    },
  ];
  const completed = milestones.filter((milestone) => milestone.done).length;
  const milestonePercent = Math.round((completed / milestones.length) * 100);

  const nextStep =
    progress.quizzes_taken === 0
      ? {
          title: "Take your first quiz",
          body: "Open your most recent lesson and answer the three questions — every answer comes with an explanation.",
          to: progress.recent[0] ? `/lessons/${progress.recent[0].lesson_id}` : "/explore",
          cta: progress.recent[0] ? "Open the lesson" : "Find a topic",
        }
      : progress.average_score < 70
        ? {
            title: "Review the explanations",
            body: "Your average is below 70%. Revisit missed questions, then retake a quiz — the tutor can explain any step.",
            to: progress.recent[0] ? `/lessons/${progress.recent[0].lesson_id}` : "/explore",
            cta: "Review a lesson",
          }
        : progress.saved === 0
          ? {
              title: "Save a lesson worth keeping",
              body: "Your scores look healthy. Save the lesson you want to revisit so it is one click away.",
              to: progress.recent[0] ? `/lessons/${progress.recent[0].lesson_id}` : "/explore",
              cta: "Open a lesson",
            }
          : progress.subjects.length < 3
            ? {
                title: "Balance your subjects",
                body: "You have not studied every subject yet. A change of domain often makes the next concept click.",
                to: "/explore",
                cta: "Explore topics",
              }
            : {
                title: "Keep the streak alive",
                body: "You have studied all three subjects. Pick a harder topic or revisit a lesson at the next difficulty.",
                to: "/explore",
                cta: "Find a challenge",
              };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Progress</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
            Your learning, in numbers
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-mist-400">
            {progress.lessons === 0
              ? "Generate a lesson and this report will start filling itself in."
              : `${progress.topics_explored} ${progress.topics_explored === 1 ? "topic" : "topics"} explored across ${progress.subjects.length} ${progress.subjects.length === 1 ? "subject" : "subjects"}, with ${progress.quizzes_taken} scored ${progress.quizzes_taken === 1 ? "attempt" : "attempts"}.`}
          </p>
        </div>
        <Link to="/explore" className="btn-primary shrink-0 !px-4 !py-2.5 text-sm">
          <Compass className="h-4 w-4" aria-hidden="true" />
          Explore topics
        </Link>
      </header>

      {progress.lessons === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={LineChart}
            title="No data yet — generate your first lesson"
            description="Once you generate lessons and take quizzes, this page tracks weekly activity, subject balance, milestones, and recent scores."
            action={
              <Link to="/explore" className="btn-primary">
                <Compass className="h-4 w-4" aria-hidden="true" />
                Choose a topic
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Lessons"
              value={progress.lessons}
              hint={`${progress.topics_explored} distinct topics`}
              icon={BookOpen}
              accent="#8b7cf6"
            />
            <StatCard
              label="Quiz attempts"
              value={progress.quizzes_taken}
              hint={`Best single score ${progress.best_score}%`}
              icon={Trophy}
              accent="#22d3ee"
            />
            <StatCard
              label="Average score"
              value={`${progress.average_score}%`}
              hint="Weighted across all attempts"
              icon={LineChart}
              accent="#34d399"
            />
            <StatCard
              label="Streak"
              value={`${progress.streak_days}d`}
              hint={progress.streak_days > 0 ? "Keep it going today" : "Start with one activity"}
              icon={Flame}
              accent="#fbbf24"
            />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
            <div className="space-y-6">
              <section className="card p-5" aria-labelledby="activity-heading">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">Momentum</p>
                    <h2
                      id="activity-heading"
                      className="mt-1 font-display text-xl font-semibold text-white"
                    >
                      Last seven days
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-mist-400">
                      <Activity className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                      {weeklyTotal} {weeklyTotal === 1 ? "activity" : "activities"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-mist-400">
                      Peak {peak} in a day
                    </span>
                  </div>
                </div>
                <div className="mt-6">
                  <ActivityChart days={progress.weekly_activity} />
                </div>
                <p className="mt-4 text-[11px] leading-5 text-mist-500">
                  Activity counts lessons generated and quiz attempts submitted. The bars reset at
                  local midnight.
                </p>
              </section>

              <section className="card p-5" aria-labelledby="subjects-heading">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">Balance</p>
                    <h2
                      id="subjects-heading"
                      className="mt-1 font-display text-xl font-semibold text-white"
                    >
                      Subject breakdown
                    </h2>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-mist-400">
                    {progress.subjects.length} of 3 subjects
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {progress.subjects.map((subject) => (
                    <div
                      key={subject.name}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-sm font-medium text-mist-200">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: subject.accent }}
                            aria-hidden="true"
                          />
                          {subject.name}
                        </span>
                        <span className="font-mono text-[10px] text-mist-500">
                          {subject.lessons} {subject.lessons === 1 ? "lesson" : "lessons"} ·{" "}
                          {subject.average_score}% avg
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(4, subject.average_score)}%`,
                            backgroundColor: subject.accent,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card p-5" aria-labelledby="recent-heading">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow">Timeline</p>
                    <h2
                      id="recent-heading"
                      className="mt-1 font-display text-xl font-semibold text-white"
                    >
                      Recent activity
                    </h2>
                  </div>
                  <Link
                    to="/library"
                    className="text-[11px] text-violet-300 transition hover:text-violet-200"
                  >
                    Open library
                  </Link>
                </div>

                <ul className="mt-4 divide-y divide-white/[0.06]">
                  {progress.recent.map((activity) => (
                    <li key={`${activity.lesson_id}-${activity.created_at}`}>
                      <Link
                        to={`/lessons/${activity.lesson_id}`}
                        className="flex items-center gap-3 py-3 transition hover:opacity-90"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-mist-400">
                          {activity.score === null ? (
                            <BookOpen className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-medium text-mist-200">
                            {activity.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-mist-500">
                            {activity.subject} · {relativeDate(activity.created_at)}
                          </p>
                        </div>
                        <span
                          className={
                            activity.score === null
                              ? "shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-mist-500"
                              : "shrink-0 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300"
                          }
                        >
                          {activity.score === null ? "opened" : `${activity.score}%`}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-mist-600"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="space-y-4">
              <section className="card p-5" aria-labelledby="milestones-heading">
                <div className="flex items-center gap-4">
                  <ProgressRing
                    value={milestonePercent}
                    size={72}
                    stroke={6}
                    label={`${completed}/${milestones.length}`}
                    accent="#8b7cf6"
                  />
                  <div>
                    <p className="eyebrow">Milestones</p>
                    <h2
                      id="milestones-heading"
                      className="mt-1 font-display text-lg font-semibold text-white"
                    >
                      {completed} of {milestones.length} reached
                    </h2>
                    <p className="mt-0.5 text-[11px] text-mist-500">
                      Small wins, tracked automatically
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-3">
                  {milestones.map((milestone) => (
                    <li key={milestone.title} className="flex items-start gap-2.5">
                      {milestone.done ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="mt-0.5 h-4 w-4 shrink-0 text-mist-600"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <p
                          className={
                            milestone.done
                              ? "text-xs font-medium text-mist-200"
                              : "text-xs font-medium text-mist-400"
                          }
                        >
                          {milestone.title}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-4 text-mist-500">
                          {milestone.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="card border-cyan-400/15 bg-gradient-to-br from-cyan-500/[0.07] to-violet-500/[0.05] p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
                  <Target className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="mt-3 font-display text-base font-semibold text-white">
                  {nextStep.title}
                </h2>
                <p className="mt-1.5 text-xs leading-5 text-mist-400">{nextStep.body}</p>
                <Link to={nextStep.to} className="btn-primary mt-4 !px-3.5 !py-2 text-xs">
                  {nextStep.cta}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </section>

              <section className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                      Saved lessons
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold text-white">
                      {progress.saved}
                    </p>
                  </div>
                  <Link to="/library" className="btn-secondary !px-3 !py-1.5 text-[11px]">
                    Open library
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
