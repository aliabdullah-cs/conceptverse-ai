# ConceptVerse AI

**Learn the idea, then watch it move.**

ConceptVerse AI is a portfolio MVP of an AI-powered learning platform. It turns a topic into a structured lesson, an interactive 2D/3D lab, a scored quiz, and a Socratic tutor conversation — all in one place. The app works fully offline with curated content and no API key, then upgrades to live AI when an OpenAI-compatible endpoint is configured.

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
| URL | `http://localhost:5173` after starting both servers |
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
- Strict per-user ownership checks on every lesson, quiz, and tutor request
- AI can only **select an approved visualization key** and supply constrained parameters — it never executes generated code
- Server-side parameter sanitization and clamping before anything reaches the renderer
- Graceful fallback to curated content when the AI provider fails, times out, or returns malformed JSON
- Rate limits on AI, login, and registration endpoints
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
│ React Router                 │◄──────►│ SQLite (Postgres-ready ORM)       │
│ React Three Fiber + Three.js │        │                                  │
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
- Python 3.14 (3.12+ should work), Django 6.1, Django REST Framework
- SimpleJWT for stateless authentication
- Pydantic for AI response schemas
- HTTPX for OpenAI-compatible requests
- SQLite for zero-config local development

**Frontend**
- React 19, TypeScript 5.9, Vite 7
- Tailwind CSS 3.4 with custom design tokens
- React Router 7
- Three.js, React Three Fiber, and Drei
- Axios with automatic JWT refresh-and-retry
- Lucide icons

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
# {"status": "ok", "service": "conceptverse-api"}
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

All endpoints are under `/api/`. Except for auth, catalog, health, and demo credentials, requests require `Authorization: Bearer <access-token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health/` | Service health check |
| `GET` | `/auth/demo/` | Demo credentials (when enabled) |
| `POST` | `/auth/register/` | Create an account |
| `POST` | `/auth/login/` | Obtain access and refresh tokens |
| `POST` | `/auth/refresh/` | Rotate the access token |
| `GET/PATCH` | `/auth/me/` | Read or update the current profile |
| `GET` | `/catalog/subjects/` | List subjects |
| `GET` | `/catalog/topics/` | Search and filter topics |
| `GET` | `/catalog/visualizations/` | List approved lab templates |
| `GET` | `/lessons/` | List the current user's lessons |
| `POST` | `/lessons/generate/` | Generate or reuse a lesson |
| `GET` | `/lessons/:id/` | Lesson details and quiz |
| `POST` | `/lessons/:id/save/` | Toggle save state |
| `POST` | `/lessons/:id/ask/` | Ask the lesson tutor |
| `POST` | `/lessons/:id/quiz/submit/` | Submit quiz answers |
| `GET` | `/progress/` | Progress summary and activity |

Errors are normalized to `{"detail": "..."}`. Validation failures also expose field-level details.

---

## Tests and verification

### Backend

```bash
python backend/manage.py check
python backend/manage.py test accounts catalog learning
```

The suite covers authentication, token refresh, catalog filters, lesson generation and deduplication, save toggles, quiz scoring, tutor behavior, progress aggregation, AI fallback, malformed AI output, visualization parameter clamping, ownership isolation, throttling behavior, and authentication failures.

### Frontend

```bash
cd frontend
npm run build
```

This runs strict TypeScript checking (`tsc --noEmit`) before the production Vite build. The build intentionally lazy-loads the lesson route so Three.js is not shipped in the landing-page bundle.

---

## Project structure

```
.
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
│   ├── config/                   # settings, URLs, error handling
│   ├── requirements.txt
│   └── manage.py
├── frontend/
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
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   └── plans/                    # implementation plan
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

**Why SQLite?**
Zero setup for reviewers. The models and ORM queries avoid SQLite-specific behavior; PostgreSQL plus environment-driven settings is the documented production step.

---

## Current scope and next steps

**Included in this MVP**
- Full auth, catalog, lesson, quiz, tutor, save, library, profile, and progress flows
- Three subjects and 19 curated launch topics
- 11 interactive labs
- Offline demo mode and live AI integration
- Backend test suite and production frontend build

**Deliberately out of scope**
- Hosted production deployment and CI/CD
- PostgreSQL migration and object storage
- Payments, institutional dashboards, and teacher authoring tools
- Native mobile apps
- Arbitrary AI-generated visualization code

**Roadmap**
1. Add PostgreSQL, Docker Compose, and CI (lint, tests, build) on GitHub Actions.
2. Add Playwright end-to-end coverage and screenshot regression tests.
3. Add spaced-repetition review and quiz retake analytics.
4. Add teacher-created topics and moderation.
5. Add streaming tutor responses and citation links inside lessons.

---

## Author

Built by **Ali Abdullah Khan** as a portfolio project for full-stack AI product engineering.

If you are reviewing this project: the most useful places to start are `backend/learning/ai/service.py` (safety and fallback), `backend/catalog/visualizations.py` (the validated lab registry), and `frontend/src/components/visualizations/` (the interactive layer).
