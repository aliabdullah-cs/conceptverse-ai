import {
  ArrowRight,
  Loader2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/ui/EmptyState";
import { PageLoader } from "../components/ui/Spinner";
import { TopicCard } from "../components/topic/TopicCard";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { api, getErrorMessage } from "../lib/api";
import type { Difficulty, Subject, Topic } from "../types";
import { cn } from "../lib/utils";

const DIFFICULTIES: Array<{ value: Difficulty | "all"; label: string }> = [
  { value: "all", label: "All levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export function ExplorePage() {
  useDocumentTitle("Explore topics");
  const { isAuthenticated, user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const subjectParam = searchParams.get("subject");
  const topicParam = searchParams.get("topic");

  const [topics, setTopics] = useState<Topic[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState(subjectParam ?? "all");
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "all">("all");
  const [generatingId, setGeneratingId] = useState<number | null>(null);

  const [customTopic, setCustomTopic] = useState("");
  const [customDifficulty, setCustomDifficulty] = useState<Difficulty>(
    user?.preferred_difficulty ?? "intermediate",
  );
  const [customLoading, setCustomLoading] = useState(false);

  const autoTopicRef = useRef<string | null>(null);
  const redirectRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get<Topic[]>("/catalog/topics/"),
      api.get<Subject[]>("/catalog/subjects/"),
    ])
      .then(([topicResponse, subjectResponse]) => {
        if (cancelled) return;
        setTopics(topicResponse.data);
        setSubjects(subjectResponse.data);
      })
      .catch((caught) => {
        if (!cancelled) setError(getErrorMessage(caught));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (subjectParam) setSubjectFilter(subjectParam);
  }, [subjectParam]);

  const generateTopic = async (topic: Topic) => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: `/explore?topic=${encodeURIComponent(topic.title)}` },
      });
      return;
    }
    setGeneratingId(topic.id);
    try {
      const response = await api.post<{ id: number }>("/lessons/generate/", {
        topic: topic.title,
        subject_slug: topic.subject.slug,
        difficulty: topic.difficulty,
      });
      navigate(`/lessons/${response.data.id}`);
    } catch (caught) {
      notify(getErrorMessage(caught), "error");
      setGeneratingId(null);
    }
  };

  useEffect(() => {
    if (loading || !topicParam) return;
    const match = topics.find(
      (topic) => topic.title.toLowerCase() === topicParam.toLowerCase(),
    );
    if (!match) return;

    if (!isAuthenticated) {
      if (!redirectRef.current) {
        redirectRef.current = true;
        navigate("/login", {
          state: { from: `/explore?topic=${encodeURIComponent(match.title)}` },
          replace: true,
        });
      }
      return;
    }

    if (autoTopicRef.current === topicParam) return;
    autoTopicRef.current = topicParam;
    void generateTopic(match);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, topicParam, topics, isAuthenticated, navigate]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return topics.filter((topic) => {
      if (subjectFilter !== "all" && topic.subject.slug !== subjectFilter) return false;
      if (difficultyFilter !== "all" && topic.difficulty !== difficultyFilter) return false;
      if (!query) return true;
      return (
        topic.title.toLowerCase().includes(query) ||
        topic.description.toLowerCase().includes(query) ||
        topic.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });
  }, [topics, search, subjectFilter, difficultyFilter]);

  const handleCustomGenerate = async (event: FormEvent) => {
    event.preventDefault();
    const title = customTopic.trim();
    if (title.length < 2) return;
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/explore" } });
      return;
    }
    setCustomLoading(true);
    try {
      const response = await api.post<{ id: number }>("/lessons/generate/", {
        topic: title,
        difficulty: customDifficulty,
      });
      navigate(`/lessons/${response.data.id}`);
    } catch (caught) {
      notify(getErrorMessage(caught), "error");
      setCustomLoading(false);
    }
  };

  const activeFilters =
    (subjectFilter !== "all" ? 1 : 0) +
    (difficultyFilter !== "all" ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const clearFilters = () => {
    setSearch("");
    setSubjectFilter("all");
    setDifficultyFilter("all");
  };

  if (loading) return <PageLoader label="Loading the catalog…" />;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="card p-8 text-center">
          <p className="text-sm font-semibold text-rose-300">Could not load the catalog</p>
          <p className="mt-2 text-sm text-mist-400">{error}</p>
          <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-5">
            Reload page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
            Explore {topics.length} launch topics
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-mist-400">
            Every topic comes with a curated lab. Generate the lesson and the AI picks the matching
            visualization, writes the explanation, and prepares the quiz.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-mist-500">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            {subjects.length} subjects
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
            <Wand2 className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
            Custom topics supported
          </span>
        </div>
      </header>

      <div className="mt-7 card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor="topic-search">
              Search topics
            </label>
            <input
              id="topic-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title, description, or tag…"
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

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
            <label className="sr-only" htmlFor="difficulty-filter">
              Filter by difficulty
            </label>
            <select
              id="difficulty-filter"
              value={difficultyFilter}
              onChange={(event) =>
                setDifficultyFilter(event.target.value as Difficulty | "all")
              }
              className="rounded-lg border border-white/10 bg-ink-900 px-3 py-2.5 text-xs text-white focus:border-violet-400/60 focus:outline-none"
            >
              {DIFFICULTIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubjectFilter("all")}
            className={cn("chip", subjectFilter === "all" && "chip-active")}
          >
            All subjects
            <span className="font-mono text-[9px] opacity-70">{topics.length}</span>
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
              <span className="font-mono text-[9px] opacity-70">{subject.topic_count}</span>
            </button>
          ))}
          {activeFilters > 0 ? (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 text-[11px] text-mist-500 transition hover:text-white"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Clear filters ({activeFilters})
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-xs text-mist-500" aria-live="polite">
          Showing <span className="font-semibold text-mist-200">{filtered.length}</span> of{" "}
          {topics.length} topics
        </p>
        {!isAuthenticated ? (
          <p className="hidden text-[11px] text-mist-500 sm:block">
            Sign in to generate a lesson and save it.
          </p>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Search}
            title="No topics match those filters"
            description="Try a broader search, switch the subject, or generate a custom topic below."
            action={
              <button type="button" onClick={clearFilters} className="btn-secondary">
                Clear all filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              loading={generatingId === topic.id}
              onLearn={generateTopic}
            />
          ))}
        </div>
      )}

      <section className="mt-10 overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/15 via-ink-850 to-cyan-500/10">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">Beyond the catalog</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white">
              Generate a custom topic
            </h2>
            <p className="mt-2 text-sm leading-6 text-mist-400">
              Type any concept — the AI will build a lesson and choose the closest approved lab. If
              the provider is unavailable, a curated fallback keeps the flow working.
            </p>
          </div>

          <form onSubmit={handleCustomGenerate} className="space-y-3">
            <div>
              <label className="label" htmlFor="custom-topic">
                Topic
              </label>
              <div className="relative">
                <Sparkles
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300"
                  aria-hidden="true"
                />
                <input
                  id="custom-topic"
                  type="text"
                  value={customTopic}
                  onChange={(event) => setCustomTopic(event.target.value)}
                  minLength={2}
                  maxLength={160}
                  placeholder="e.g. Hash Tables, Orbital Mechanics, Matrices"
                  className="input !pl-9"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="custom-difficulty">
                Difficulty
              </label>
              <select
                id="custom-difficulty"
                value={customDifficulty}
                onChange={(event) => setCustomDifficulty(event.target.value as Difficulty)}
                className="rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-xs text-white focus:border-violet-400/60 focus:outline-none"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <button
                type="submit"
                disabled={customTopic.trim().length < 2 || customLoading}
                className="btn-primary flex-1 !py-2.5 text-xs"
              >
                {customLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {customLoading ? "Building lesson…" : "Generate lesson"}
              </button>
            </div>
            <p className="text-[10px] leading-4 text-mist-500">
              AI chooses the lab template; it never writes or runs code. Parameters are validated
              against the server registry.
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
