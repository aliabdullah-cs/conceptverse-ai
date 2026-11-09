import { isAxiosError } from "axios";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock3,
  Compass,
  FlaskConical,
  GraduationCap,
  Layers,
  ListChecks,
  Loader2,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { QuizPanel } from "../components/lesson/QuizPanel";
import { TutorPanel } from "../components/lesson/TutorPanel";
import { Badge } from "../components/ui/Badge";
import { RichText } from "../components/ui/RichText";
import { PageLoader } from "../components/ui/Spinner";
import { LazyVisualization } from "../components/visualizations/LazyVisualization";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { api, getErrorMessage } from "../lib/api";
import { difficultyLabel, formatDate } from "../lib/utils";
import type { LessonDetail } from "../types";

const DIFFICULTY_VARIANT = {
  beginner: "emerald",
  intermediate: "cyan",
  advanced: "rose",
} as const;

export function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const lessonId = Number(id);
  const { notify } = useToast();

  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useDocumentTitle(lesson?.title ?? "Lesson");

  const load = useCallback(async () => {
    if (!Number.isFinite(lessonId) || lessonId <= 0) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const response = await api.get<LessonDetail>(`/lessons/${lessonId}/`);
      setLesson(response.data);
    } catch (caught) {
      if (isAxiosError(caught) && caught.response?.status === 404) {
        setNotFound(true);
      } else {
        setError(getErrorMessage(caught));
      }
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    setLesson(null);
    void load();
  }, [load]);

  const toggleSave = async () => {
    if (!lesson || saving) return;
    setSaving(true);
    try {
      const response = await api.post<{ saved: boolean }>(`/lessons/${lesson.id}/save/`);
      const saved = response.data.saved;
      setLesson((current) => (current ? { ...current, saved } : current));
      notify(
        saved ? "Lesson saved to your library." : "Lesson removed from your library.",
        "success",
      );
    } catch (caught) {
      notify(getErrorMessage(caught), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleGraded = (percent: number) => {
    setLesson((current) => {
      if (!current?.quiz) return current;
      const best = Math.max(current.quiz.best_score ?? 0, percent);
      return {
        ...current,
        best_score: Math.max(current.best_score ?? 0, percent),
        quiz: {
          ...current.quiz,
          attempt_count: current.quiz.attempt_count + 1,
          last_score: percent,
          best_score: best,
        },
      };
    });
  };

  if (loading) return <PageLoader label="Opening your lesson…" />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
        <p className="font-mono text-6xl font-semibold text-white/[0.08]">404</p>
        <h1 className="mt-4 font-display text-3xl font-semibold text-white">
          We couldn&apos;t find that lesson
        </h1>
        <p className="mt-3 text-sm leading-6 text-mist-400">
          It may have been generated under a different account, or the link is incomplete. Start
          from the catalog and the lesson will be ready in seconds.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/explore" className="btn-primary">
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore topics
          </Link>
          <Link to="/dashboard" className="btn-secondary">
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
          <TriangleAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold text-white">
          This lesson didn&apos;t load
        </h1>
        <p className="mt-2 text-sm leading-6 text-mist-400">
          {error || "The lesson response was empty. Try loading it again."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => void load()} className="btn-primary">
            Try again
          </button>
          <Link to="/explore" className="btn-secondary">
            Browse topics
          </Link>
        </div>
      </div>
    );
  }

  const toc = [
    { id: "objectives", label: "Learning objectives" },
    { id: "lab", label: "Interactive lab" },
    ...lesson.sections.map((section, index) => ({
      id: `section-${index}`,
      label: section.heading,
    })),
    ...(lesson.quiz ? [{ id: "quiz", label: "Practice quiz" }] : []),
    { id: "tutor", label: "Ask the tutor" },
  ];

  const providerLabel =
    lesson.provider === "openai"
      ? "AI generated"
      : lesson.provider === "fallback"
        ? "Curated fallback"
        : "Curated library";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav
        className="flex flex-wrap items-center gap-2 text-xs text-mist-500"
        aria-label="Breadcrumb"
      >
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 transition hover:text-mist-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Explore
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-mist-300">{lesson.subject_name}</span>
        <span aria-hidden="true">/</span>
        <span className="line-clamp-1 text-mist-400">{lesson.title}</span>
      </nav>

      <header className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={DIFFICULTY_VARIANT[lesson.difficulty] ?? "neutral"}>
              {difficultyLabel(lesson.difficulty)}
            </Badge>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-mist-400">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: lesson.subject_accent }}
                aria-hidden="true"
              />
              {lesson.subject_name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-mist-400">
              <Clock3 className="h-3 w-3" aria-hidden="true" />
              {lesson.estimated_minutes} min
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-mist-400">
              <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
              {providerLabel}
            </span>
          </div>

          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
            {lesson.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-mist-400 sm:text-base">
            {lesson.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => void toggleSave()}
            disabled={saving}
            aria-pressed={lesson.saved}
            className={
              lesson.saved
                ? "btn-secondary !px-4 !py-2.5 text-sm"
                : "btn-primary !px-4 !py-2.5 text-sm"
            }
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : lesson.saved ? (
              <BookmarkCheck className="h-4 w-4 text-violet-300" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
            {lesson.saved ? "Saved" : "Save lesson"}
          </button>
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section
            id="objectives"
            className="scroll-mt-24 card p-5 sm:p-6"
            aria-labelledby="objectives-heading"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow">By the end</p>
                <h2
                  id="objectives-heading"
                  className="mt-0.5 font-display text-xl font-semibold text-white"
                >
                  What you&apos;ll be able to do
                </h2>
              </div>
            </div>
            {lesson.objectives.length > 0 ? (
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {lesson.objectives.map((objective) => (
                  <li
                    key={objective}
                    className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-sm leading-6 text-mist-300"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-mist-400">
                Work through the explanation and lab below, then check yourself with the quiz.
              </p>
            )}
          </section>

          <section id="lab" className="scroll-mt-24" aria-labelledby="lab-heading">
            <h2 id="lab-heading" className="sr-only">
              Interactive lab
            </h2>
            <LazyVisualization visualization={lesson.visualization} />
            <p className="mt-2.5 flex items-start gap-2 px-1 text-xs leading-5 text-mist-500">
              <FlaskConical
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300"
                aria-hidden="true"
              />
              <span>
                {lesson.visualization.caption || lesson.visualization_caption}
                <span className="ml-1 text-mist-600">
                  · Approved template, server-validated parameters.
                </span>
              </span>
            </p>
          </section>

          {lesson.sections.map((section, index) => (
            <article
              key={`${section.heading}-${index}`}
              id={`section-${index}`}
              className="scroll-mt-24 card p-5 sm:p-6"
              aria-labelledby={`section-heading-${index}`}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[11px] text-mist-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2
                  id={`section-heading-${index}`}
                  className="font-display text-xl font-semibold leading-tight text-white"
                >
                  {section.heading}
                </h2>
              </div>

              <div className="prose-body mt-4">
                <RichText text={section.body} />
              </div>

              {section.key_points.length > 0 ? (
                <div className="mt-5 rounded-xl border border-cyan-400/15 bg-cyan-500/[0.05] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
                    <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                    Key points
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {section.key_points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm leading-6 text-mist-300"
                      >
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan-300"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </article>
          ))}

          {lesson.quiz ? (
            <div id="quiz" className="scroll-mt-24">
              <QuizPanel lessonId={lesson.id} quiz={lesson.quiz} onGraded={handleGraded} />
            </div>
          ) : null}

          <div id="tutor" className="scroll-mt-24">
            <TutorPanel lessonId={lesson.id} initialMessages={lesson.messages} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-ink-900/50 px-5 py-4">
            <p className="text-xs leading-5 text-mist-500">
              Finished this lesson? Generate the next topic or revisit your saved library.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/explore" className="btn-secondary !px-3.5 !py-2 text-xs">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Next topic
              </Link>
              <Link to="/library" className="btn-ghost !px-3.5 !py-2 text-xs">
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                My library
              </Link>
            </div>
          </div>
        </div>

        <aside className="space-y-4 self-start lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-0.5">
          <nav className="card p-4" aria-label="On this page">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500">
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              On this page
            </p>
            <ul className="mt-3 space-y-0.5">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="line-clamp-1 rounded-md px-2 py-1.5 text-xs text-mist-400 transition hover:bg-white/[0.05] hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {lesson.prerequisites.length > 0 ? (
            <section className="card p-4" aria-labelledby="prereq-heading">
              <p
                id="prereq-heading"
                className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Before this
              </p>
              <ul className="mt-2.5 space-y-1.5">
                {lesson.prerequisites.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-5 text-mist-400">
                    <span
                      className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-violet-400"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {lesson.related_topics.length > 0 ? (
            <section className="card p-4" aria-labelledby="related-heading">
              <p
                id="related-heading"
                className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500"
              >
                Related topics
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {lesson.related_topics.map((topic) => (
                  <Link
                    key={topic}
                    to={`/explore?topic=${encodeURIComponent(topic)}`}
                    className="chip text-[10px]"
                  >
                    {topic}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section className="card p-4" aria-labelledby="details-heading">
            <p
              id="details-heading"
              className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500"
            >
              Lesson details
            </p>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-mist-500">Provider</dt>
                <dd className="text-mist-300">{providerLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-mist-500">Model</dt>
                <dd className="max-w-[170px] truncate font-mono text-[10px] text-mist-400">
                  {lesson.model_name || "curated"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-mist-500">Difficulty</dt>
                <dd className="text-mist-300">{difficultyLabel(lesson.difficulty)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-mist-500">Est. time</dt>
                <dd className="text-mist-300">{lesson.estimated_minutes} min</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-mist-500">Created</dt>
                <dd className="text-mist-300">{formatDate(lesson.created_at)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-mist-500">Best score</dt>
                <dd className={lesson.best_score === null ? "text-mist-500" : "text-emerald-300"}>
                  {lesson.best_score === null ? "Not attempted" : `${lesson.best_score}%`}
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
