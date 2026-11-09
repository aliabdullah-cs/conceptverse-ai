# ConceptVerse AI MVP Implementation Plan

> **For agentic workers:** This plan is executed natively in this session. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Build a working, portfolio-ready MVP of ConceptVerse AI: an AI-powered learning platform with structured lessons, validated interactive 2D/3D visualizations, tutoring, quizzes, saved lessons, and progress tracking.

**Architecture:** Django REST Framework backend with JWT auth owns users, curated catalog, lesson generation, quiz state, and progress. A provider-agnostic AI layer supports OpenAI-compatible APIs and a deterministic curated fallback so every feature works without a key. React + TypeScript + Vite + Tailwind frontend consumes the API; React Three Fiber renders the 3D labs.

**Tech Stack:** Python 3.12+, Django 6.1, DRF, SimpleJWT, SQLite (Postgres in production), httpx, pydantic; React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, Three.js, React Three Fiber, Drei, Lucide; Docker Compose, Gunicorn, WhiteNoise, Nginx, Playwright, Vitest.

**Spec:** `C:\Users\Black Hawk\Desktop\PROJECT PROPOSAL.docx` (read this session). Stack choice confirmed by user: Django REST + React. Timeline: MVP now.

## Global Constraints

- Never execute AI output as code. The AI may only select a key from the approved visualization registry and supply params; every param is validated/clamped server-side.
- API endpoints are namespaced under `/api/` and use consistent JSON errors.
- All lesson, quiz, and tutoring data is user-scoped; ownership is enforced on every object lookup.
- AI endpoints are rate-limited.
- Secrets stay in `.env`; `.env.example` documents every variable.
- The app must work fully with `AI_PROVIDER=mock` and no external key.
- Default tests use SQLite and require no network access.

## Review Focus

1. Malformed AI JSON → fallback lesson, never a 500.
2. Out-of-range/malicious visualization params → clamped to approved schema.
3. One user opening another user's lesson/quiz → 404.
4. Empty states (no lessons, no saves, no quiz attempts) → useful actions, not blank screens.
5. Unauthenticated custom-topic generation → redirect to login, no data loss.

---

## Task 1: Backend foundation
**Files:** `backend/config/settings.py`, `config/urls.py`, `config/exceptions.py`; `accounts/*`; `catalog/*`; `learning/*`; migrations.
- [x] Django project + dependencies installed.
- [x] Custom email-based user model, JWT register/login/refresh/me.
- [x] Catalog models for subjects, topics, approved visualization templates.
- [x] Learning models for lessons, saved lessons, quizzes, questions, attempts, tutor messages.
- [x] Migrations + seed catalog.

## Task 2: AI layer + lesson generation
**Files:** `catalog/visualizations.py`, `learning/ai/{schemas,content,providers,service}.py`, `learning/services.py`.
- [x] Pydantic lesson schema + JSON extraction/validation.
- [x] Curated content for 19 launch topics across CS, Math, Physics.
- [x] OpenAI-compatible provider with retry/fallback to curated content.
- [x] Server-side visualization parameter sanitization.
- [x] Tests for malformed output and unsafe params.

## Task 3: REST API
**Files:** `accounts/{serializers,views,urls}.py`, `catalog/{serializers,views,urls}.py`, `learning/{serializers,views,urls,throttles}.py`.
- [x] Auth endpoints.
- [x] Public catalog endpoints (subjects/topics/visualizations).
- [x] Lesson generate/detail/list/delete/save/ask/quiz submit.
- [x] Progress summary.
- [x] API tests for auth, ownership, quiz privacy, generation, progress.

## Task 4: Frontend shell + design system
**Files:** `frontend/*` (Vite React TS), `src/index.css`, `src/components/layout/*`, `src/lib/*`, contexts.
- [x] Tailwind design tokens, typography, focus states, reduced-motion support.
- [x] Auth context + API client with JWT refresh.
- [x] Navbar, route guards, toasts, loading/empty/error states.

## Task 5: Public + auth pages
**Files:** `src/pages/{Landing,Login,Register}.tsx`, components.
- [x] Landing with product story, subject data, 3D hero accent.
- [x] Login/register with accessible forms and demo credentials.
- [x] Responsive layouts.

## Task 6: Explore + lesson experience
**Files:** `src/pages/{Explore,Lesson,Library,Progress,Profile}.tsx`, `src/components/visualizations/*`, `src/components/lesson/*`.
- [x] Browse/search/filter curated topics and generate custom lessons.
- [x] Lesson tabs: Learn, Visualize, Practice, Tutor.
- [x] 11 labs: array search, sorting, binary tree, graph traversal, linked list, stack/queue, function graph, unit circle, projectile, pendulum, wave.
- [x] Quiz submission with explanations; save; tutor chat; library; progress.

## Task 7: Verification + docs
**Files:** `backend/**/tests.py`, `README.md`, `.env.example`, `.gitignore`.
- [x] `manage.py check`, migrations, seed, backend tests pass.
- [x] `npm run build` passes (TypeScript + Vite).
- [x] Smoke test API end-to-end with Django test client.
- [x] Document setup, architecture, AI configuration, demo credentials, scope/roadmap.

## Task 8: Production hardening
**Files:** `.github/workflows/ci.yml`, Docker files, `frontend/e2e/*`, tooling configs, settings, docs.
- [x] Database-aware health, liveness, and readiness endpoints.
- [x] Server-side logout with refresh-token ownership validation and blacklisting.
- [x] Paginated lesson and library APIs with bounded page sizes.
- [x] OpenAPI schema and Swagger UI, validated in CI.
- [x] Production settings, Gunicorn, WhiteNoise, and PostgreSQL via `DATABASE_URL`.
- [x] Docker Compose stack with PostgreSQL and an Nginx frontend.
- [x] Ruff, coverage, ESLint, Prettier, Vitest, and Testing Library.
- [x] Playwright end-to-end suite for auth, learning, and accessibility flows.
- [x] Lazy-loaded labs and vendor chunk splitting.
- [x] GitHub Actions CI for backend, frontend, E2E, and Docker builds.
- [x] Updated README, `.env.example`, and deployment notes.

## Out of scope for this MVP
- Automatic 3D generation for arbitrary topics.
- 20–30 visualizations (we ship 11 polished, validated templates).
- Native mobile apps, institutional dashboards, payments.
- A hosted public deployment and object storage (the Compose stack is deployment-ready).

---

**Status:** Completed 2026-11-08. Backend: 93 tests passing, Ruff clean, OpenAPI schema clean. Frontend: type-check, lint, 14 unit tests, production build, and 9 Playwright flows passing.
