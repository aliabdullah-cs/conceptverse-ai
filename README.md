# ConceptVerse AI

**Learn the idea, then watch it move.**

ConceptVerse AI is a production-hardened portfolio project: an AI-powered learning platform that turns a topic into a structured lesson, an interactive 2D/3D lab, a scored quiz, and a Socratic tutor conversation — all in one place. It runs with zero configuration on SQLite with curated content, and ships with Docker, PostgreSQL, CI, and Playwright end-to-end coverage for a realistic deployment. The app works fully offline without an API key, then upgrades to live AI when an OpenAI-compatible endpoint is configured.

![Stack](https://img.shields.io/badge/backend-Django%20REST%20Framework-092E20)
![Stack](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-3178C6)
![Stack](https://img.shields.io/badge/3D-Three.js%20%2F%20R3F-black)
![Status](https://img.shields.io/badge/status-portfolio%20MVP-8b7cf6)

---

## Why this project exists

Most AI study tools stop at a wall of generated text. ConceptVerse connects the explanation to something the learner can manipulate:

1. **Pick a topic** from Computer Science, Mathematics, or Physics — or describe your own.
2. **Read a structured lesson** with objectives, prerequisites, worked examples, and key takeaways.
3. **Play with a validated lab** instead of trusting a generated animation.
4. **Practice** with a multiple-choice quiz and per-question explanations.
5. **Ask the tutor** a follow-up question grounded in the lesson.
6. **Track progress** through saved lessons, quiz scores, streaks, and subject activity.

The demo account contains prepared lessons and quiz history, so the experience is populated immediately.

---

## Demo

| Field | Value |
| --- | --- |
| URL (local dev) | `http://localhost:5173` after starting both servers |
| URL (Docker) | `http://localhost:8080` after `docker compose up --build` |
| Email | `demo@conceptverse.ai` |
| Password | `conceptverse123` |

The landing page also has an **Open demo** flow that signs in automatically. Disable demo access with `DEMO_ACCOUNT_ENABLED=false` outside local development.

---

## Features

### Learning experience
- Curated catalog of **19 topics** across **3 subjects**
- Structured AI-generated lessons with sections, objectives, prerequisites, and takeaways
- Custom-topic generation with difficulty selection
- **11 approved interactive labs** rendered with React Three Fiber, SVG, and Canvas
- Lesson-scoped **AI tutor** with suggested prompts and conversation history
- Auto-generated **quizzes** with scoring, correct-answer review, and explanations
- Save/unsave lessons and revisit them in a personal library
- Progress dashboard with completion, quiz accuracy, activity chart, subject breakdown, and milestones

### Platform and safety
- Email-first custom user model with **JWT access/refresh authentication**
- Server-side logout that validates refresh-token ownership and blacklists it immediately
- Strict per-user ownership checks on every lesson, quiz, and tutor request
- AI can only **select an approved visualization key** and supply constrained parameters — it never executes generated code
- Server-side parameter sanitization and clamping before anything reaches the renderer
- Graceful fallback to curated content when the AI provider fails, times out, or returns malformed JSON
- Rate limits on AI, login, and registration endpoints
- Paginated lesson and library APIs with bounded page sizes
- Database-aware liveness and readiness probes, plus generated OpenAPI 3 documentation
- Accessible forms, keyboard-navigable labs, empty states, error states, and reduced-motion support
- Fully usable with `AI_PROVIDER=mock` and no external service

### Labs included

| Subject | Labs |
| --- | --- |
| Computer Science | Array Search, Sorting, Binary Tree, Graph Traversal, Linked List, Stack & Queue |
| Mathematics | Function Graph, Unit Circle |
| Physics | Projectile Motion, Pendulum, Wave |

Each lab is a fixed, reviewed component. The backend registry owns its approved parameter schema and defaults.

---

## Architecture

```
┌─────────────────────────────┐        ┌──────────────────────────────────┐
│ React 19 + TypeScript        │        │ Django 6.1 + DRF                  │
│ Vite + Tailwind              │  /api  │ SimpleJWT + CORS + throttles      │
│ React Router                 │◄──────►│ SQLite dev / PostgreSQL prod      │
│ React Three Fiber + Three.js │        │ Gunicorn + WhiteNoise             │
└─────────────────────────────┘        │  accounts  → users and auth       │
                                       │  catalog   → subjects, topics,    │
                                       │              approved lab schemas │
                                       │  learning  → lessons, quizzes,    │
                                       │              tutor, saves, stats  │
                                       └───────────────┬──────────────────┘
                                                       │
                                          ┌────────────▼─────────────┐
                                          │ Provider abstraction      │
                                          │ mock (curated) | OpenAI-  │
                                          │ compatible HTTP endpoint  │
                                          └───────────────────────────┘
```

### AI request flow

```
topic + difficulty
      │
      ▼
AI provider (or curated fallback)
      │  JSON
      ▼
Pydantic validation ── invalid ──► curated lesson
      │ valid
      ▼
visualization key must be registered
      │
      ▼
parameters sanitized and clamped
      │
      ▼
lesson saved to the database ──► React renders an approved lab component
```

No model output is evaluated as JavaScript or Python. This is the key security boundary of the product.

---

## Tech stack

**Backend**
- Python 3.12+, Django 6.1, Django REST Framework
- SimpleJWT with refresh rotation and token blacklisting
- Pydantic for AI response schemas
- HTTPX for OpenAI-compatible requests
- SQLite for zero-config local development; PostgreSQL via `DATABASE_URL` in production
- Gunicorn + WhiteNoise for production serving
- Ruff, coverage, and drf-spectacular for linting, coverage, and OpenAPI docs

**Frontend**
- React 19, TypeScript 5.9, Vite 7
- Tailwind CSS 3.4 with custom design tokens
- React Router 7
- Three.js, React Three Fiber, and Drei, lazy-loaded per lab
- Axios with automatic JWT refresh-and-retry
- Lucide icons
- ESLint 9, Prettier, Vitest, Testing Library, and Playwright

---

## Getting started

### Prerequisites
- Python **3.12+**
- Node.js **20+** and npm
- Git

### 1. Clone and configure

```bash
git clone https://github.com/aliabdullah-cs/conceptverse-ai.git
cd conceptverse-ai
```

Copy the environment template:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

The defaults are intentionally safe: `AI_PROVIDER=mock`, debug mode on, demo account enabled. No API key is required.

### 2. Start the backend

From the project root:

```bash
python -m venv .venv

# macOS / Linux
source .venv/bin/activate

# Windows PowerShell
.venv\Scripts\Activate.ps1

pip install -r backend/requirements.txt

python backend/manage.py migrate
python backend/manage.py seed_catalog
python backend/manage.py seed_demo
python backend/manage.py runserver
```

The API is available at `http://127.0.0.1:8000`. Check it with:

```bash
curl http://127.0.0.1:8000/api/health/
# {"status":"ok","service":"conceptverse-api","version":"1.1.0","database":"ok"}
```

`seed_catalog` is idempotent. `seed_demo` creates the demo learner and four prepared lessons; use `python backend/manage.py seed_demo --reset` to rebuild that account's data.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` to `127.0.0.1:8000`.

### 4. Sign in

Use the demo account above, or register a new account. New accounts start with an empty dashboard and can generate their first lesson from **Explore**.

### 5. Run with Docker and PostgreSQL (optional)

The repository includes a production-style Compose stack with PostgreSQL 17, Gunicorn, WhiteNoise, and an Nginx frontend:

```bash
docker compose up --build
```

Open **http://localhost:8080**. The backend API is available at **http://localhost:8000**, and the OpenAPI docs are at **http://localhost:8000/api/docs/**.

The first boot applies migrations, collects static files, seeds the catalog, and creates the demo learner. Put deployment overrides in a root `.env` file (Compose reads it automatically). At minimum, change `DJANGO_SECRET_KEY` and disable the demo account before exposing the stack publicly:

```env
DJANGO_SECRET_KEY=replace-with-a-long-random-value
DEMO_ACCOUNT_ENABLED=false
DJANGO_ALLOWED_HOSTS=example.com
CORS_ALLOWED_ORIGINS=https://example.com
CSRF_TRUSTED_ORIGINS=https://example.com
```

Stop the stack with `docker compose down`. Add `-v` to also delete the PostgreSQL volume and start fresh. The backend also accepts a plain `DATABASE_URL`, so the same image works with a managed PostgreSQL service outside Compose.

---

## Using live AI

Set the following in `.env` and restart the backend:

```env
AI_PROVIDER=openai
AI_API_KEY=your-key
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

`AI_BASE_URL` can point at any OpenAI-compatible `/chat/completions` provider. If the provider is unreachable, returns malformed output, or produces an unapproved visualization key, the backend logs the failure and serves a curated lesson. Lesson records record whether they came from `mock`, live AI, or fallback.

For a production deployment, also set a strong `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, restrict `DJANGO_ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`, and disable the demo account.

---

## API overview

All endpoints are under `/api/`. Except for auth, catalog, health, schema, and demo credentials, requests require `Authorization: Bearer <access-token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health/` | Service health plus database status |
| `GET` | `/health/live/` | Liveness probe (no database access) |
| `GET` | `/health/ready/` | Readiness probe (returns 503 when the database is unavailable) |
| `GET` | `/schema/` | OpenAPI 3 schema |
| `GET` | `/docs/` | Interactive Swagger UI |
| `GET` | `/auth/demo/` | Demo credentials (when enabled) |
| `POST` | `/auth/register/` | Create an account |
| `POST` | `/auth/login/` | Obtain access and refresh tokens |
| `POST` | `/auth/refresh/` | Rotate the access token |
| `POST` | `/auth/logout/` | Revoke the submitted refresh token |
| `GET/PATCH` | `/auth/me/` | Read or update the current profile |
| `GET` | `/catalog/subjects/` | List subjects |
| `GET` | `/catalog/topics/` | Search and filter topics |
| `GET` | `/catalog/visualizations/` | List approved lab templates |
| `GET` | `/lessons/` | List the current user's lessons (paginated) |
| `POST` | `/lessons/generate/` | Generate or reuse a lesson |
| `GET` | `/lessons/:id/` | Lesson details and quiz |
| `POST` | `/lessons/:id/save/` | Toggle save state |
| `POST` | `/lessons/:id/ask/` | Ask the lesson tutor |
| `POST` | `/lessons/:id/quiz/submit/` | Submit quiz answers |
| `GET` | `/progress/` | Progress summary and activity |

Lesson and library collections accept `?page=` and `?page_size=` (default 12, maximum 50) and return `count`, `next`, `previous`, and `results`. Errors are normalized to `{"detail": "..."}`. Validation failures also expose field-level details.

---

## Tests and verification

### Backend

```bash
cd backend

# Lint
ruff check .

# Django checks and missing-migration guard
python manage.py check
python manage.py makemigrations --check --dry-run

# Full suite (93 tests)
python manage.py test

# Coverage (85%+ on the current suite)
coverage run manage.py test
coverage report --fail-under=84

# Validate the generated OpenAPI schema
python manage.py spectacular --file ../schema.yml --validate --fail-on-warn
```

The suite covers authentication, token refresh and logout revocation, catalog filters, pagination, lesson generation and deduplication, save toggles, quiz scoring, tutor behavior, progress aggregation, AI fallback, malformed AI output, visualization parameter clamping, ownership isolation, throttling behavior, health/readiness responses, and authentication failures.

### Frontend

```bash
cd frontend

# Type-check, lint, unit tests, and production build
npm run verify

# Formatting
npm run format:check

# Real browser flows (starts Django and Vite automatically)
npm run e2e:install   # once: installs Playwright Chromium
npm run e2e
```

The Playwright suite covers the public landing page, protected-route redirects, UI login, server-side logout with refresh-token revocation, lesson generation, lazy lab loading, quiz grading, the tutor, saving/removing a library lesson, and automated axe accessibility checks.

E2E expects the demo account and catalog to exist. From the project root:

```bash
python backend/manage.py migrate
python backend/manage.py seed_catalog
python backend/manage.py seed_demo
```

The Vite build lazy-loads the lesson route, so Three.js stays out of the landing-page bundle. The Three.js vendor chunk is intentionally isolated and only fetched when an interactive lab enters the viewport.

### Continuous integration

`.github/workflows/ci.yml` runs four jobs on every push and pull request:

- **Backend** — Ruff, Django checks, missing-migration check, 93-test suite, coverage floor, and OpenAPI validation.
- **Frontend** — ESLint, application and E2E type-checks, Vitest, and the production build.
- **E2E** — a fresh SQLite database with seeded catalog/demo data, Playwright Chromium, and the full browser suite; reports are uploaded on failure.
- **Docker** — builds both production images with `docker compose build`.

---

## Project structure

```
.
├── .github/
│   └── workflows/ci.yml          # backend, frontend, E2E, and Docker jobs
├── backend/
│   ├── accounts/                 # custom user, JWT auth, profile
│   ├── catalog/                  # subjects, topics, lab registry, seeds
│   │   ├── seeds.py              # 19 curated topics
│   │   └── visualizations.py     # approved schemas + sanitization
│   ├── learning/
│   │   ├── ai/                   # schemas, providers, fallback content
│   │   ├── services.py           # generation, quizzes, tutor, progress
│   │   ├── models.py
│   │   ├── views.py
│   │   └── tests.py
│   ├── config/                   # settings, URLs, health checks, errors
│   ├── requirements.txt
│   ├── requirements-dev.txt      # ruff + coverage
│   ├── Dockerfile
│   ├── docker-entrypoint.sh
│   └── manage.py
├── frontend/
│   ├── e2e/                      # Playwright public, auth, learning specs
│   ├── src/
│   │   ├── components/           # layout, lesson, UI, 11 visualization labs
│   │   ├── contexts/             # auth and toasts
│   │   ├── hooks/
│   │   ├── lib/                  # API client, utils, visualization metadata
│   │   ├── pages/                # landing, auth, dashboard, explore, lesson,
│   │   │                         # library, progress, profile, 404
│   │   ├── App.tsx
│   │   ├── types.ts
│   │   └── index.css
│   ├── eslint.config.js
│   ├── playwright.config.ts
│   ├── vitest.config.ts
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   └── plans/                    # implementation plan
├── docker-compose.yml            # PostgreSQL + backend + nginx frontend
├── .env.example
└── .gitignore
```

---

## Design decisions

**Why Django REST + React instead of the original Next.js/Supabase proposal?**
The project brief originally suggested Next.js and Supabase. Django was chosen to demonstrate explicit API design, relational modeling, JWT auth, and a clean AI service boundary, while React + Three.js provides a better fit for the interactive labs. The trade-off is a separate frontend deployment; Vite's dev proxy keeps local development simple.

**Why curated fallback content?**
An AI product demo that breaks without an API key is not a reliable demo. Mock mode makes every feature testable offline, and live AI becomes an enhancement rather than a dependency.

**Why only 11 labs instead of arbitrary generated 3D?**
Arbitrary code generation is unsafe and visually inconsistent. The AI selects from reviewed components with schema-bound parameters. This keeps rendering deterministic, accessible, and testable while still giving the learner a personalized visualization.

**Why SQLite locally and PostgreSQL in production?**
SQLite gives reviewers a zero-setup start, while `DATABASE_URL` switches the same Django code to PostgreSQL for Docker and managed deployments. The ORM queries avoid SQLite-specific behavior, and the CI suite runs against SQLite so every check stays fast and reproducible.

**Why keep API documentation generated?**
The API is part of the portfolio. `drf-spectacular` derives an OpenAPI 3 schema from the live views and serializers, and CI fails on schema warnings, so `/api/docs/` cannot silently drift from the implementation.

---

## Current scope and next steps

**Included**
- Full auth, catalog, lesson, quiz, tutor, save, library, profile, and progress flows
- Three subjects and 19 curated launch topics
- 11 interactive labs
- Offline demo mode and live AI integration
- 93 backend tests, frontend unit tests, and real Playwright browser tests
- Production settings, PostgreSQL + Docker Compose, and health/readiness probes
- OpenAPI schema and Swagger UI
- GitHub Actions CI with lint, tests, build, E2E, and Docker image checks

**Deliberately out of scope**
- A hosted public deployment (the Compose stack is deployment-ready, but no cloud account is included)
- Object storage for user uploads and CDN configuration
- Payments, institutional dashboards, and teacher authoring tools
- Native mobile apps
- Arbitrary AI-generated visualization code

**Roadmap**
1. Deploy the Compose stack to a managed host and add uptime monitoring.
2. Add spaced-repetition review and quiz retake analytics.
3. Add teacher-created topics and moderation.
4. Add streaming tutor responses and citation links inside lessons.
5. Add object storage and a CDN for lesson media.

---

## Author

Built by **Ali Abdullah Khan** as a portfolio project for full-stack AI product engineering.

If you are reviewing this project: the most useful places to start are `backend/learning/ai/service.py` (safety and fallback), `backend/catalog/visualizations.py` (the validated lab registry), and `frontend/src/components/visualizations/` (the interactive layer).
