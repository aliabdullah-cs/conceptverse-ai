import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  FlaskConical,
  Gauge,
  Layers,
  LineChart,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { api } from "../lib/api";
import type { Subject, Topic } from "../types";
import { SubjectIcon } from "../components/SubjectIcon";
import { Badge } from "../components/ui/Badge";

const FALLBACK_SUBJECTS: Subject[] = [
  {
    id: 1,
    name: "Computer Science",
    slug: "computer-science",
    tagline: "Algorithms, data structures, and the machinery of computation.",
    description: "",
    icon: "cpu",
    accent: "#8b7cf6",
    topic_count: 12,
  },
  {
    id: 2,
    name: "Mathematics",
    slug: "mathematics",
    tagline: "Functions, geometry, and the language of patterns.",
    description: "",
    icon: "sigma",
    accent: "#22d3ee",
    topic_count: 4,
  },
  {
    id: 3,
    name: "Physics",
    slug: "physics",
    tagline: "Motion, forces, and the rules of the physical world.",
    description: "",
    icon: "atom",
    accent: "#fb7185",
    topic_count: 3,
  },
];

const HERO_BARS = [34, 58, 46, 72, 61, 88, 53, 79];
const ACTIVE_BAR = 5;

const STEPS = [
  {
    icon: BookOpen,
    title: "Pick a topic",
    body: "Choose from 19 curated launch topics across computer science, mathematics, and physics.",
  },
  {
    icon: Sparkles,
    title: "AI builds the lesson",
    body: "The tutor writes a structured explanation, chooses an approved lab, and creates a quiz.",
  },
  {
    icon: FlaskConical,
    title: "Play, test, remember",
    body: "Manipulate the visualization, ask follow-up questions, and check your understanding.",
  },
];

const FEATURES = [
  {
    icon: BrainCircuit,
    title: "A tutor that stays grounded",
    body: "Answers are generated from the lesson context, so the conversation stays on the topic instead of drifting.",
  },
  {
    icon: ShieldCheck,
    title: "Validated labs, not generated code",
    body: "The AI may only choose from 11 approved visualization templates. Parameters are clamped and sanitized server-side.",
  },
  {
    icon: CheckCircle2,
    title: "Quizzes with explanations",
    body: "Every question is scored instantly and comes with the reasoning behind the correct answer.",
  },
  {
    icon: Layers,
    title: "A library that remembers",
    body: "Save lessons, revisit them later, and keep every quiz attempt connected to the topic that produced it.",
  },
  {
    icon: LineChart,
    title: "Progress you can read",
    body: "Streaks, weekly activity, average scores, and subject breakdowns — not vanity charts.",
  },
  {
    icon: Zap,
    title: "Works without an API key",
    body: "A curated offline provider means the demo runs end-to-end even with no external AI credentials.",
  },
];

export function LandingPage() {
  useDocumentTitle("Learn the idea, then watch it move");
  const { isAuthenticated, user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get<Subject[]>("/catalog/subjects/"),
      api.get<Topic[]>("/catalog/topics/?featured=true"),
    ])
      .then(([subjectResponse, topicResponse]) => {
        if (cancelled) return;
        setSubjects(subjectResponse.data);
        setTopics(topicResponse.data.slice(0, 3));
      })
      .catch(() => {
        /* The landing page still works with curated fallbacks. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const displaySubjects = subjects.length > 0 ? subjects : FALLBACK_SUBJECTS;

  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div
          className="pointer-events-none absolute inset-0 bg-grid opacity-60 mask-fade-b"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:px-8 lg:pb-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1.5 text-[11px] font-semibold text-violet-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              AI lessons with guardrails, not generated code
            </span>

            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Learn the idea.
              <br />
              <span className="text-gradient">Then watch it move.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-mist-400 sm:text-lg">
              ConceptVerse turns abstract topics into structured lessons, interactive 3D labs, and a
              tutor that checks what you actually understood.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="btn-primary !px-5 !py-3 text-sm"
              >
                {isAuthenticated
                  ? `Continue as ${user?.display_name.split(" ")[0]}`
                  : "Start learning free"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/login?demo=1" className="btn-secondary !px-5 !py-3 text-sm">
                <Play className="h-4 w-4" aria-hidden="true" />
                Try the demo
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-mist-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                No credit card
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FlaskConical className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                11 interactive labs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                Offline-ready demo
              </span>
            </div>
          </div>

          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div
              className="absolute -inset-8 rounded-[3rem] bg-gradient-to-tr from-violet-500/20 via-transparent to-cyan-400/10 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900/90 shadow-card backdrop-blur-xl">
              <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                <p className="ml-2 font-mono text-[10px] text-mist-500">
                  conceptverse / binary-search
                </p>
                <span className="ml-auto rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-300">
                  live lab
                </span>
              </div>

              <div className="grid gap-4 p-4 sm:grid-cols-[1fr_170px] sm:p-5">
                <div className="relative flex h-56 items-end gap-2 overflow-hidden rounded-xl border border-white/[0.06] bg-[#070812] p-4">
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-violet-500/10 to-transparent"
                    aria-hidden="true"
                  />
                  {HERO_BARS.map((height, index) => {
                    const active = index === ACTIVE_BAR;
                    const eliminated = index < 2;
                    return (
                      <div key={index} className="flex flex-1 flex-col items-center gap-2">
                        <span
                          className={`font-mono text-[9px] ${
                            active ? "font-bold text-amber-200" : "text-mist-500"
                          }`}
                        >
                          {active ? "44" : height}
                        </span>
                        <div
                          className={`w-full rounded-t-md transition-all duration-500 ${
                            active
                              ? "bg-gradient-to-t from-amber-500/80 to-amber-300 shadow-[0_0_24px_-2px_rgba(251,191,36,0.7)]"
                              : eliminated
                                ? "bg-white/[0.04]"
                                : "bg-gradient-to-t from-violet-600/70 to-violet-400/80"
                          }`}
                          style={{ height: `${height}%` }}
                        />
                        <span className="font-mono text-[8px] text-mist-600">{index}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2.5">
                    <p className="text-[9px] uppercase tracking-widest text-mist-500">Algorithm</p>
                    <p className="mt-0.5 text-xs font-semibold text-white">Binary search</p>
                  </div>
                  <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2.5">
                    <p className="text-[9px] uppercase tracking-widest text-mist-500">Window</p>
                    <p className="mt-0.5 font-mono text-xs text-violet-200">2 … 9</p>
                  </div>
                  <div className="rounded-lg border border-amber-400/20 bg-amber-500/10 p-2.5">
                    <p className="text-[9px] uppercase tracking-widest text-amber-300/80">
                      Compare
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-amber-200">44 = 44</p>
                  </div>
                  <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 p-2.5">
                    <p className="text-[9px] uppercase tracking-widest text-emerald-300/80">
                      Result
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-emerald-200">
                      Found · O(log n)
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-3 text-[10px] text-mist-500">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                  AI tutor ready
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                  Approved template
                </span>
                <span className="font-mono">3 questions</span>
              </div>
            </div>

            <div className="absolute -left-4 top-24 hidden animate-float rounded-xl border border-white/10 bg-ink-850/95 px-3 py-2 shadow-card backdrop-blur-lg md:flex md:items-center md:gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                <BrainCircuit className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-semibold text-white">Tutor answer</p>
                <p className="text-[9px] text-mist-500">grounded in lesson</p>
              </div>
            </div>
            <div className="absolute -right-3 bottom-14 hidden animate-float rounded-xl border border-white/10 bg-ink-850/95 px-3 py-2 shadow-card backdrop-blur-lg [animation-delay:1.4s] md:flex md:items-center md:gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-semibold text-white">Quiz 3 / 3</p>
                <p className="text-[9px] text-mist-500">100% · explained</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-ink-900/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 sm:grid-cols-4 sm:px-6 lg:px-8">
          {[
            { value: "19", label: "curated launch topics" },
            { value: "11", label: "interactive 3D/2D labs" },
            { value: "3", label: "core subjects" },
            { value: "100%", label: "works with no API key" },
          ].map((stat) => (
            <div key={stat.label} className="text-center sm:text-left">
              <p className="font-display text-2xl font-semibold text-white">{stat.value}</p>
              <p className="mt-0.5 text-[11px] leading-4 text-mist-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8" id="subjects">
        <div className="max-w-2xl">
          <p className="eyebrow">Subjects</p>
          <h2 className="section-title mt-2">Three subjects. One visual language.</h2>
          <p className="mt-3 text-sm leading-6 text-mist-400">
            Every subject gets its own accent, its own lab vocabulary, and the same structured
            lesson format — so switching topics never means relearning the interface.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {displaySubjects.map((subject) => (
            <Link
              key={subject.slug}
              to={`/explore?subject=${subject.slug}`}
              className="card card-hover group relative overflow-hidden p-5"
            >
              <div
                className="absolute inset-x-0 top-0 h-24 opacity-20 blur-2xl transition group-hover:opacity-30"
                style={{ background: subject.accent }}
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-start justify-between">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl border"
                    style={{
                      borderColor: `${subject.accent}55`,
                      backgroundColor: `${subject.accent}18`,
                      color: subject.accent,
                    }}
                  >
                    <SubjectIcon icon={subject.icon} className="h-5 w-5" />
                  </span>
                  <Badge variant="neutral">{subject.topic_count} topics</Badge>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {subject.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-mist-400">{subject.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition group-hover:text-violet-200">
                  Explore {subject.name.toLowerCase()}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-ink-900/30" id="how-it-works">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">How it works</p>
              <h2 className="section-title mt-2">From blank page to working intuition.</h2>
            </div>
            <Link to="/explore" className="btn-secondary !px-4 !py-2 text-xs">
              Browse the catalog
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-white/[0.07] bg-ink-850/60 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-3xl font-semibold text-white/[0.07]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-mist-400">{step.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {topics.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Start here</p>
              <h2 className="section-title mt-2">Featured launch lessons.</h2>
              <p className="mt-3 text-sm leading-6 text-mist-400">
                These are the topics the demo account already has prepared — open one and the lab is
                ready to play with.
              </p>
            </div>
            <Link to="/explore" className="btn-ghost text-xs">
              See all 19 topics
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {topics.map((topic) => (
              <Link
                key={topic.id}
                to={`/explore?topic=${encodeURIComponent(topic.title)}`}
                className="card card-hover group flex flex-col p-5"
              >
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: topic.subject.accent }}
                    aria-hidden="true"
                  />
                  <span className="text-mist-400">{topic.subject.name}</span>
                  <span className="ml-auto rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-mist-500">
                    {topic.difficulty}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-white transition group-hover:text-violet-200">
                  {topic.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-mist-400">
                  {topic.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-violet-300">
                  Open lesson
                  <ArrowRight
                    className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="border-t border-white/[0.06] bg-ink-900/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Built carefully</p>
            <h2 className="section-title mt-2">AI where it helps. Rails where it matters.</h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-500/10 text-cyan-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3.5 font-display text-sm font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-6 text-mist-400">{feature.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 via-ink-850 to-cyan-500/10 px-6 py-12 text-center sm:px-12">
          <div
            className="pointer-events-none absolute inset-0 bg-grid opacity-30"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="eyebrow">Your next topic</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Stop reading about algorithms. Start stepping through them.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-mist-400">
              Create an account to save lessons, keep quiz history, and track your streak. Or jump
              straight into the prepared demo.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/register" className="btn-primary !px-5 !py-3 text-sm">
                Create your account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/login?demo=1" className="btn-secondary !px-5 !py-3 text-sm">
                <Play className="h-4 w-4" aria-hidden="true" />
                Sign in as demo learner
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
