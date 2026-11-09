import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  Flame,
  LineChart,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ActivityChart } from "../components/progress/ActivityChart";
import { LessonCard } from "../components/lesson/LessonCard";
import { EmptyState } from "../components/ui/EmptyState";
import { PageLoader } from "../components/ui/Spinner";
import { StatCard } from "../components/ui/StatCard";
import { useAuth } from "../contexts/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { api, getErrorMessage } from "../lib/api";
import { relativeDate } from "../lib/utils";
import type { LessonListItem, Paginated, ProgressSummary } from "../types";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardPage() {
  useDocumentTitle("Dashboard");
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [lessons, setLessons] = useState<LessonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [progressResponse, lessonsResponse] = await Promise.all([
        api.get<ProgressSummary>("/progress/"),
        api.get<Paginated<LessonListItem>>("/lessons/", {
          params: { page_size: 6 },
        }),
      ]);
      setProgress(progressResponse.data);
      setLessons(lessonsResponse.data.results);
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !progress) return <PageLoader label="Loading your dashboard…" />;

  if (error && !progress) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="card p-8 text-center">
          <p className="text-sm font-semibold text-rose-300">Could not load your dashboard</p>
          <p className="mt-2 text-sm text-mist-400">{error}</p>
          <button type="button" onClick={() => void load()} className="btn-primary mt-5">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!progress) return null;

  const firstName = user?.display_name.split(" ")[0] ?? "learner";
  const weeklyTotal = progress.weekly_activity.reduce((sum, day) => sum + day.count, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
            {greeting()}, {firstName}.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-mist-400">
            {progress.lessons === 0
              ? "Your first lesson is one click away. Pick a topic and the lab is ready in seconds."
              : `You have explored ${progress.topics_explored} ${progress.topics_explored === 1 ? "topic" : "topics"} across ${progress.subjects.length} ${progress.subjects.length === 1 ? "subject" : "subjects"}. Keep the momentum going.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {progress.streak_days} day streak
          </span>
          <Link to="/explore" className="btn-primary !px-4 !py-2 text-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            New lesson
          </Link>
        </div>
      </header>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Lessons"
          value={progress.lessons}
          hint="Generated and ready to revisit"
          icon={BookOpen}
          accent="#8b7cf6"
        />
        <StatCard
          label="Quizzes taken"
          value={progress.quizzes_taken}
          hint="Every attempt is scored"
          icon={Trophy}
          accent="#22d3ee"
        />
        <StatCard
          label="Average score"
          value={`${progress.average_score}%`}
          hint={`Best single score ${progress.best_score}%`}
          icon={LineChart}
          accent="#34d399"
        />
        <StatCard
          label="Saved"
          value={progress.saved}
          hint="Lessons waiting in your library"
          icon={Bookmark}
          accent="#fbbf24"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-6">
          <section aria-labelledby="continue-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Pick up where you left off</p>
                <h2
                  id="continue-heading"
                  className="mt-1 font-display text-2xl font-semibold text-white"
                >
                  Continue learning
                </h2>
              </div>
              <Link to="/explore" className="btn-ghost text-xs">
                Explore
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {lessons.length === 0 ? (
              <EmptyState
                icon={Compass}
                title="No lessons yet"
                description="Choose a catalog topic or type your own. ConceptVerse will build the explanation, lab, and quiz in one request."
                action={
                  <Link to="/explore" className="btn-primary">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Generate your first lesson
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {lessons.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} />
                ))}
              </div>
            )}
          </section>

          <section className="card p-5" aria-labelledby="weekly-heading">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Momentum</p>
                <h2
                  id="weekly-heading"
                  className="mt-1 font-display text-lg font-semibold text-white"
                >
                  Last 7 days
                </h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-mist-400">
                {weeklyTotal} {weeklyTotal === 1 ? "activity" : "activities"}
              </span>
            </div>
            <div className="mt-5">
              <ActivityChart days={progress.weekly_activity} />
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card overflow-hidden">
            <div className="border-b border-white/[0.06] bg-gradient-to-r from-amber-500/10 to-transparent px-5 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300/80">
                    Current streak
                  </p>
                  <p className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-semibold text-white">
                      {progress.streak_days}
                    </span>
                    <span className="text-xs text-mist-400">
                      {progress.streak_days === 1 ? "day" : "days"}
                    </span>
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/15 text-amber-300">
                  <Flame className="h-6 w-6" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-5 text-mist-400">
                {progress.streak_days > 1
                  ? "A lesson or quiz today keeps the streak alive."
                  : "Complete one activity today to start a streak."}
              </p>
            </div>
            <div className="space-y-2 p-4">
              <Link
                to="/library"
                className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-xs text-mist-300 transition hover:border-white/15 hover:text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Bookmark className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  Saved library
                </span>
                <span className="font-mono text-[10px] text-mist-500">{progress.saved}</span>
              </Link>
              <Link
                to="/progress"
                className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-xs text-mist-300 transition hover:border-white/15 hover:text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <LineChart className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  Full progress report
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-mist-500" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="card p-5" aria-labelledby="subjects-heading">
            <h2 id="subjects-heading" className="font-display text-base font-semibold text-white">
              Subject balance
            </h2>
            {progress.subjects.length === 0 ? (
              <p className="mt-2 text-xs leading-5 text-mist-500">
                Generate lessons in more than one subject to see the breakdown here.
              </p>
            ) : (
              <div className="mt-4 space-y-3.5">
                {progress.subjects.map((subject) => (
                  <div key={subject.name}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1.5 text-mist-300">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: subject.accent }}
                          aria-hidden="true"
                        />
                        {subject.name}
                      </span>
                      <span className="font-mono text-[10px] text-mist-500">
                        {subject.lessons} {subject.lessons === 1 ? "lesson" : "lessons"} ·{" "}
                        {subject.average_score}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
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
            )}
          </section>

          {progress.recent.length > 0 ? (
            <section className="card p-5" aria-labelledby="recent-heading">
              <div className="flex items-center justify-between">
                <h2 id="recent-heading" className="font-display text-base font-semibold text-white">
                  Recent activity
                </h2>
                <Link to="/progress" className="text-[11px] text-violet-300 hover:text-violet-200">
                  View all
                </Link>
              </div>
              <ul className="mt-3 space-y-2.5">
                {progress.recent.slice(0, 4).map((activity) => (
                  <li key={`${activity.lesson_id}-${activity.created_at}`}>
                    <Link
                      to={`/lessons/${activity.lesson_id}`}
                      className="block rounded-lg px-2 py-1.5 transition hover:bg-white/[0.04]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-1 text-xs font-medium text-mist-200">
                          {activity.title}
                        </p>
                        <span
                          className={`shrink-0 font-mono text-[10px] ${
                            activity.score === null ? "text-mist-500" : "text-emerald-300"
                          }`}
                        >
                          {activity.score === null ? "—" : `${activity.score}%`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-mist-500">
                        {activity.subject} · {relativeDate(activity.created_at)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
