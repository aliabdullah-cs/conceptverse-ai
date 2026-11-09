import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { api, getErrorMessage } from "../lib/api";
import type { DemoCredentials } from "../types";

const BENEFITS = [
  "Structured lessons with objectives and key points",
  "Interactive labs you can pause, step, and reset",
  "Quizzes scored instantly with explanations",
  "Saved lessons and progress analytics",
];

export function LoginPage() {
  useDocumentTitle("Log in");
  const { login, isAuthenticated, initializing } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [demo, setDemo] = useState<DemoCredentials | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  const demoRequested = new URLSearchParams(location.search).get("demo") === "1";
  const rawFrom = (location.state as { from?: string } | null)?.from;
  const target = rawFrom && rawFrom.startsWith("/") ? rawFrom : "/dashboard";

  useEffect(() => {
    if (!initializing && isAuthenticated) {
      navigate(target, { replace: true });
    }
  }, [initializing, isAuthenticated, navigate, target]);

  useEffect(() => {
    let active = true;
    api
      .get<DemoCredentials>("/auth/demo/")
      .then((response) => {
        if (active) setDemo(response.data);
      })
      .catch(() => {
        /* Demo is optional; the form still works. */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (demoRequested && demo?.enabled) {
      setEmail(demo.email);
      setPassword(demo.password);
    }
  }, [demoRequested, demo]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      notify("Welcome back.", "success");
      navigate(target, { replace: true });
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    if (!demo?.enabled) return;
    setError("");
    setDemoLoading(true);
    try {
      await login(demo.email, demo.password);
      notify("Demo session ready — 4 prepared lessons.", "success");
      navigate(target, { replace: true });
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
      <div className="mx-auto w-full max-w-md animate-fade-up">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-white">Log in to continue</h1>
        <p className="mt-2 text-sm leading-6 text-mist-400">
          Pick up your saved lessons, quiz history, and streak where you left off.
        </p>

        {demo?.enabled ? (
          <div
            className={`mt-6 rounded-xl border p-4 ${
              demoRequested
                ? "border-cyan-400/30 bg-cyan-500/[0.08]"
                : "border-white/[0.08] bg-white/[0.03]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Demo learner
                </p>
                <p className="mt-1 text-[11px] leading-5 text-mist-400">
                  Preloaded with 4 lessons, saved topics, and quiz attempts.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDemo}
                disabled={demoLoading}
                className="btn-secondary shrink-0 !px-3 !py-1.5 text-[11px]"
              >
                {demoLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {demoLoading ? "Opening…" : "Open demo"}
              </button>
            </div>
            <p className="mt-3 font-mono text-[10px] text-mist-500">
              {demo.email} · {demo.password}
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error ? (
            <div
              className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
              role="alert"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label className="label" htmlFor="login-email">
              Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="input !pl-9"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="login-password">
              Password
            </label>
            <div className="relative">
              <LockKeyhole
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                className="input !pl-9 !pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-mist-500 transition hover:text-mist-200"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !email || !password}
            className="btn-primary w-full !py-2.5"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-mist-400">
          New here?{" "}
          <Link to="/register" className="font-semibold text-violet-300 hover:text-violet-200">
            Create an account
          </Link>
        </p>
      </div>

      <div className="hidden animate-fade-up lg:block [animation-delay:100ms]">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-violet-600/15 via-ink-850 to-cyan-500/10 p-8">
          <div
            className="pointer-events-none absolute inset-0 bg-grid opacity-40"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-mist-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              ConceptVerse AI
            </span>
            <h2 className="mt-6 max-w-md font-display text-3xl font-semibold leading-tight text-white">
              A lesson, a lab, and a tutor in the same place.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-mist-400">
              The demo account is preloaded so you can evaluate the full experience without
              generating anything first.
            </p>

            <ul className="mt-8 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-mist-300">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/[0.07] bg-ink-950/40 p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
              <p className="text-xs leading-5 text-mist-400">
                AI output never becomes executable code. The model selects an approved lab template
                and supplies parameters that the server validates and clamps.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
