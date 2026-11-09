import { Bookmark, ChevronDown, Compass, Loader2, Search, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LessonCard } from "../components/lesson/LessonCard";
import { EmptyState } from "../components/ui/EmptyState";
import { PageLoader } from "../components/ui/Spinner";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { api, getErrorMessage } from "../lib/api";
import { cn } from "../lib/utils";
import type { LessonListItem, Paginated } from "../types";

const PAGE_SIZE = 12;

interface SubjectFacet {
  slug: string;
  name: string;
  accent: string;
  count: number;
}

export function LibraryPage() {
  useDocumentTitle("Your library");
  const { notify } = useToast();

  const [lessons, setLessons] = useState<LessonListItem[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [removingId, setRemovingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get<Paginated<LessonListItem>>("/lessons/", {
        params: { saved: true, page_size: PAGE_SIZE, page: 1 },
      });
      setLessons(response.data.results);
      setCount(response.data.count);
      setPage(1);
      setHasMore(Boolean(response.data.next));
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const response = await api.get<Paginated<LessonListItem>>("/lessons/", {
        params: { saved: true, page_size: PAGE_SIZE, page: nextPage },
      });
      setLessons((current) => [...current, ...response.data.results]);
      setPage(nextPage);
      setHasMore(Boolean(response.data.next));
    } catch (caught) {
      notify(getErrorMessage(caught), "error");
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    void load();
  }, [load]);

  const subjects = useMemo<SubjectFacet[]>(() => {
    const map = new Map<string, SubjectFacet>();
    for (const lesson of lessons) {
      const existing = map.get(lesson.subject_slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(lesson.subject_slug, {
          slug: lesson.subject_slug,
          name: lesson.subject_name,
          accent: lesson.subject_accent,
          count: 1,
        });
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [lessons]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return lessons.filter((lesson) => {
      if (subjectFilter !== "all" && lesson.subject_slug !== subjectFilter) return false;
      if (!query) return true;
      return (
        lesson.title.toLowerCase().includes(query) ||
        lesson.summary.toLowerCase().includes(query) ||
        lesson.subject_name.toLowerCase().includes(query)
      );
    });
  }, [lessons, search, subjectFilter]);

  const averageBest = useMemo(() => {
    const scores = lessons
      .map((lesson) => lesson.best_score)
      .filter((score): score is number => score !== null);
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  }, [lessons]);

  const unsave = async (lesson: LessonListItem) => {
    if (removingId !== null) return;
    setRemovingId(lesson.id);
    try {
      const response = await api.post<{ saved: boolean }>(`/lessons/${lesson.id}/save/`);
      if (!response.data.saved) {
        setLessons((current) => current.filter((item) => item.id !== lesson.id));
        setCount((current) => Math.max(0, current - 1));
        notify(`Removed “${lesson.title}” from your library.`, "success");
      }
    } catch (caught) {
      notify(getErrorMessage(caught), "error");
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) return <PageLoader label="Loading your library…" />;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="card p-8 text-center">
          <p className="text-sm font-semibold text-rose-300">Could not load your library</p>
          <p className="mt-2 text-sm text-mist-400">{error}</p>
          <button type="button" onClick={() => void load()} className="btn-primary mt-5">
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Library</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
            Lessons worth keeping
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-mist-400">
            Every lesson you save stays linked to its lab, quiz history, and tutor conversation.
            Save a topic now and come back to it without generating it again.
          </p>
        </div>
        <Link to="/explore" className="btn-primary shrink-0 !px-4 !py-2.5 text-sm">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Generate a lesson
        </Link>
      </header>

      {count === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Bookmark}
            title="Your library is empty"
            description="Open a lesson from the catalog and press Save. It will appear here with its quiz score and labs intact."
            action={
              <Link to="/explore" className="btn-primary">
                <Compass className="h-4 w-4" aria-hidden="true" />
                Browse the catalog
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-7 grid grid-cols-3 gap-3">
            <div className="card px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                Saved
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-white">{count}</p>
            </div>
            <div className="card px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                Subjects
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-white">
                {subjects.length}
              </p>
            </div>
            <div className="card px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                Average best
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-white">
                {averageBest === null ? "—" : `${averageBest}%`}
              </p>
            </div>
          </div>

          <div className="card mt-5 p-4 sm:p-5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
                aria-hidden="true"
              />
              <label className="sr-only" htmlFor="library-search">
                Search saved lessons
              </label>
              <input
                id="library-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your saved lessons…"
                className="input !pl-9"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-mist-500 transition hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSubjectFilter("all")}
                className={cn("chip", subjectFilter === "all" && "chip-active")}
              >
                All subjects
                <span className="font-mono text-[9px] opacity-70">{count}</span>
              </button>
              {subjects.map((subject) => (
                <button
                  key={subject.slug}
                  type="button"
                  onClick={() => setSubjectFilter(subject.slug)}
                  className={cn("chip", subjectFilter === subject.slug && "chip-active")}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: subject.accent }}
                    aria-hidden="true"
                  />
                  {subject.name}
                  <span className="font-mono text-[9px] opacity-70">{subject.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-xs text-mist-500" aria-live="polite">
              Showing <span className="font-semibold text-mist-200">{filtered.length}</span> of{" "}
              {count} saved
              {hasMore ? <span className="text-mist-600"> · {lessons.length} loaded</span> : null}
            </p>
            {removingId !== null ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-mist-500">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Updating library…
              </span>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={Search}
                title="No saved lessons match"
                description="Try a broader search or switch back to all subjects."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setSubjectFilter("all");
                    }}
                    className="btn-secondary"
                  >
                    Clear filters
                  </button>
                }
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} onUnsave={unsave} />
              ))}
            </div>
          )}

          {hasMore ? (
            <div className="mt-6 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => void loadMore()}
                disabled={loadingMore}
                className="btn-secondary"
              >
                {loadingMore ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
                {loadingMore ? "Loading more…" : "Load more saved lessons"}
              </button>
              <p className="text-[11px] text-mist-500">
                {lessons.length} of {count} loaded
              </p>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
