import {
  CalendarDays,
  Loader2,
  LogOut,
  Mail,
  Palette,
  RotateCcw,
  Save,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getErrorMessage } from "../lib/api";
import { cn, formatDate, initialsOf } from "../lib/utils";
import type { Difficulty, Role } from "../types";

const ROLES: Array<{ value: Role; label: string; description: string }> = [
  { value: "student", label: "Student", description: "Following a course, degree, or exam" },
  { value: "teacher", label: "Teacher", description: "Preparing explanations for others" },
  { value: "self_learner", label: "Self learner", description: "Exploring topics independently" },
];

const DIFFICULTIES: Array<{ value: Difficulty; label: string; description: string }> = [
  { value: "beginner", label: "Beginner", description: "Start with the core intuition" },
  { value: "intermediate", label: "Intermediate", description: "Balance depth and pace" },
  { value: "advanced", label: "Advanced", description: "Push into edge cases and proofs" },
];

const AVATAR_COLORS = [
  "#8b7cf6",
  "#22d3ee",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#f472b6",
  "#fb923c",
  "#60a5fa",
];

const ROLE_LABEL: Record<Role, string> = {
  student: "Student",
  teacher: "Teacher",
  self_learner: "Self learner",
};

export function ProfilePage() {
  useDocumentTitle("Profile & settings");
  const { user, updateProfile, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.display_name ?? "");
  const [role, setRole] = useState<Role>(user?.role ?? "student");
  const [difficulty, setDifficulty] = useState<Difficulty>(
    user?.preferred_difficulty ?? "intermediate",
  );
  const [avatarColor, setAvatarColor] = useState(user?.avatar_color ?? "#8b7cf6");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.display_name);
    setRole(user.role);
    setDifficulty(user.preferred_difficulty);
    setAvatarColor(user.avatar_color);
  }, [user]);

  if (!user) return null;

  const trimmedName = displayName.trim();
  const nameError =
    trimmedName.length < 2 ? "Use at least two characters for your display name." : "";
  const dirty =
    trimmedName !== user.display_name ||
    role !== user.role ||
    difficulty !== user.preferred_difficulty ||
    avatarColor !== user.avatar_color;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!dirty || nameError || saving) return;
    setSaving(true);
    setError("");
    try {
      await updateProfile({
        display_name: trimmedName,
        role,
        preferred_difficulty: difficulty,
        avatar_color: avatarColor,
      });
      notify("Profile updated.", "success");
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setDisplayName(user.display_name);
    setRole(user.role);
    setDifficulty(user.preferred_difficulty);
    setAvatarColor(user.avatar_color);
    setError("");
  };

  const handleLogout = () => {
    void logout();
    navigate("/login", { replace: true });
    notify("Signed out.", "info");
  };

  const activeRole = ROLES.find((item) => item.value === role);
  const activeDifficulty = DIFFICULTIES.find((item) => item.value === difficulty);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header>
        <p className="eyebrow">Account</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
          Profile &amp; settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-mist-400">
          Your display name and avatar appear in the navigation. Preferred difficulty seeds new
          custom lessons, and your role is shown to you as context for how you learn.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <section className="card p-5 sm:p-6" aria-labelledby="identity-heading">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                <UserRound className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow">Identity</p>
                <h2
                  id="identity-heading"
                  className="mt-0.5 font-display text-xl font-semibold text-white"
                >
                  How you appear
                </h2>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <span
                className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-ink-950 shadow-glow"
                style={{ backgroundColor: avatarColor }}
                aria-hidden="true"
              >
                {initialsOf(trimmedName || user.display_name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold text-white">
                  {trimmedName || user.display_name}
                </p>
                <p className="truncate text-xs text-mist-500">{user.email}</p>
                <p className="mt-1 text-[11px] text-mist-500">{ROLE_LABEL[role]}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="profile-name">
                  Display name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="input"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? "profile-name-error" : undefined}
                />
                {nameError ? (
                  <p id="profile-name-error" className="mt-1.5 text-[11px] text-rose-300">
                    {nameError}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-mist-500">
                    Shown in the navbar and on your dashboard greeting.
                  </p>
                )}
              </div>

              <div>
                <label className="label" htmlFor="profile-role">
                  I am a…
                </label>
                <select
                  id="profile-role"
                  value={role}
                  onChange={(event) => setRole(event.target.value as Role)}
                  className="input"
                >
                  {ROLES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] leading-4 text-mist-500">
                  {activeRole?.description}
                </p>
              </div>

              <div>
                <label className="label" htmlFor="profile-difficulty">
                  Preferred difficulty
                </label>
                <select
                  id="profile-difficulty"
                  value={difficulty}
                  onChange={(event) => setDifficulty(event.target.value as Difficulty)}
                  className="input"
                >
                  {DIFFICULTIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] leading-4 text-mist-500">
                  {activeDifficulty?.description}
                </p>
              </div>
            </div>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="avatar-heading">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
                <Palette className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow">Appearance</p>
                <h2
                  id="avatar-heading"
                  className="mt-0.5 font-display text-xl font-semibold text-white"
                >
                  Avatar colour
                </h2>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  aria-label={`Use avatar colour ${color}`}
                  aria-pressed={avatarColor.toLowerCase() === color.toLowerCase()}
                  className={cn(
                    "h-9 w-9 rounded-full border-2 transition",
                    avatarColor.toLowerCase() === color.toLowerCase()
                      ? "border-white ring-2 ring-white/30"
                      : "border-transparent hover:scale-105",
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
              <label className="ml-1 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/15 px-3 py-1.5 text-[11px] text-mist-400 transition hover:border-white/30 hover:text-white">
                Custom
                <input
                  type="color"
                  value={avatarColor}
                  onChange={(event) => setAvatarColor(event.target.value)}
                  className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  aria-label="Pick a custom avatar colour"
                />
              </label>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-mist-500">
              The avatar is generated from your initials, so it stays readable on any colour. Use a
              six-digit hex value if you pick a custom shade.
            </p>
          </section>

          {error ? (
            <div
              className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
              role="alert"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-mist-500">
              {dirty ? "You have unsaved changes." : "Everything is up to date."}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={discard}
                disabled={!dirty || saving}
                className="btn-secondary !px-4 !py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Discard
              </button>
              <button
                type="submit"
                disabled={!dirty || saving || Boolean(nameError)}
                className="btn-primary !px-4 !py-2 text-xs"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </form>

        <aside className="space-y-4">
          <section className="card p-5" aria-labelledby="account-heading">
            <h2 id="account-heading" className="font-display text-base font-semibold text-white">
              Account
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mist-500" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-mist-500">Email</dt>
                  <dd className="truncate text-mist-200">{user.email}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDays
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mist-500"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-mist-500">Member since</dt>
                  <dd className="text-mist-200">{formatDate(user.date_joined)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <UserRound
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mist-500"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-mist-500">Role</dt>
                  <dd className="text-mist-200">{ROLE_LABEL[user.role]}</dd>
                </div>
              </div>
            </dl>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-danger mt-5 w-full !py-2 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </section>

          <section className="card p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="mt-3 font-display text-base font-semibold text-white">
              Portfolio demo note
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-mist-400">
              Accounts, lessons, and quiz attempts live in this project&apos;s local database. No
              payment details are collected, and the AI provider runs offline unless an API key is
              configured.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
