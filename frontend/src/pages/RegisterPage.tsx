import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FlaskConical,
  LineChart,
  Loader2,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getErrorMessage } from "../lib/api";

const PERKS = [
  {
    icon: Sparkles,
    title: "AI-generated lessons",
    body: "Structured explanations with objectives, key points, and a matching quiz.",
  },
  {
    icon: FlaskConical,
    title: "11 interactive labs",
    body: "Search, sort, traverse, launch, swing, and tune — all in the browser.",
  },
  {
    icon: LineChart,
    title: "Real progress tracking",
    body: "Streaks, weekly activity, and subject scores you can actually act on.",
  },
];

export function RegisterPage() {
  useDocumentTitle("Create your account");
  const { register, isAuthenticated, initializing } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initializing && isAuthenticated) navigate("/dashboard", { replace: true });
  }, [initializing, isAuthenticated, navigate]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("The two passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        display_name: displayName.trim(),
        email: email.trim(),
        password,
        password_confirm: passwordConfirm,
      });
      notify("Account created. Welcome to ConceptVerse.", "success");
      navigate("/dashboard", { replace: true });
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
      <div className="mx-auto w-full max-w-md animate-fade-up">
        <p className="eyebrow">Get started</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-white">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-mist-400">
          Free for this portfolio demo. No card, no trial timer — just lessons.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          {error ? (
            <div
              className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
              role="alert"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label className="label" htmlFor="register-name">
              Display name
            </label>
            <div className="relative">
              <UserRound
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
                aria-hidden="true"
              />
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                required
                maxLength={80}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Amina Rahman"
                className="input !pl-9"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="register-email">
              Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
                aria-hidden="true"
              />
              <input
                id="register-email"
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
            <label className="label" htmlFor="register-password">
              Password
            </label>
            <div className="relative">
              <LockKeyhole
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500"
                aria-hidden="true"
              />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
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
            <p className="mt-1.5 text-[11px] text-mist-500">
              At least 8 characters. Common passwords are rejected.
            </p>
          </div>

          <div>
            <label className="label" htmlFor="register-confirm">
              Confirm password
            </label>
            <input
              id="register-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              placeholder="Repeat your password"
              className="input"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !displayName.trim() || !email || !password || !passwordConfirm}
            className="btn-primary w-full !py-2.5"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? "Creating account…" : "Create account"}
          </button>

          <p className="text-center text-[11px] leading-5 text-mist-500">
            By creating an account you agree to use the demo responsibly. This is a portfolio
            project, not a commercial service.
          </p>
        </form>

        <p className="mt-5 text-center text-sm text-mist-400">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
            Log in
          </Link>
        </p>
      </div>

      <div className="hidden animate-fade-up lg:block [animation-delay:100ms]">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-cyan-500/10 via-ink-850 to-violet-600/15 p-8">
          <div
            className="pointer-events-none absolute inset-0 bg-grid opacity-40"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-mist-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              Built for curious learners
            </span>
            <h2 className="mt-6 max-w-md font-display text-3xl font-semibold leading-tight text-white">
              One account. Three subjects. Eleven ways to see them.
            </h2>

            <div className="mt-8 space-y-4">
              {PERKS.map((perk) => {
                const Icon = perk.icon;
                return (
                  <div
                    key={perk.title}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-ink-950/40 p-3.5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-400/20 bg-violet-500/10 text-violet-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{perk.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-mist-400">{perk.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-xl border border-white/[0.07] bg-gradient-to-r from-violet-500/10 to-cyan-500/10 p-4">
              <p className="text-xs leading-5 text-mist-300">
                <span className="font-semibold text-white">Portfolio note:</span> the backend is
                Django REST Framework with JWT auth, and every lab is a hand-built React component —
                the AI only selects and parameterizes them.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
