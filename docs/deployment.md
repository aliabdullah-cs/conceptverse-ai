# Deployment guide

ConceptVerse AI ships with a production-style Compose stack and a documented path to a managed host. The same Django image also runs directly on any platform that provides Python and PostgreSQL.

## Compose stack

| Service | Image | Port | Purpose |
| --- | --- | --- | --- |
| `db` | `postgres:17-alpine` | internal | Persistent PostgreSQL data |
| `backend` | `backend/Dockerfile` | `8000` | Gunicorn + Django + WhiteNoise |
| `frontend` | `frontend/Dockerfile` | `8080` | Nginx serving the Vite build and proxying `/api` |

The backend entrypoint applies migrations, collects static files, seeds the catalog, and optionally seeds the demo learner on first boot.

```bash
docker compose up --build
curl http://localhost:8000/api/health/ready/
```

Open <http://localhost:8080>.

Stop with `docker compose down`; delete the database volume with `docker compose down -v`.

## Environment

Copy `.env.example` to `.env` and set deployment values. Compose reads the root `.env` automatically.

Minimum for a public deployment:

```env
DJANGO_SECRET_KEY=<long random value>
DJANGO_DEBUG=false
DJANGO_ALLOWED_HOSTS=example.com
CORS_ALLOWED_ORIGINS=https://example.com
CSRF_TRUSTED_ORIGINS=https://example.com
DEMO_ACCOUNT_ENABLED=false
SEED_DEMO=false
POSTGRES_PASSWORD=<strong password>
```

Set `DATABASE_URL` instead of the Compose database variables when using a managed PostgreSQL service:

```env
DATABASE_URL=postgresql://user:password@host:5432/conceptverse?sslmode=require
DB_CONN_MAX_AGE=60
```

The backend accepts any URL supported by `dj-database-url`.

## TLS and reverse proxy

Terminate TLS at your load balancer or reverse proxy, then forward `X-Forwarded-Proto`. With `DJANGO_TRUST_PROXY_HEADERS=true` (the default), Django treats HTTPS requests correctly.

Enable the production security defaults:

```env
DJANGO_SECURE_SSL_REDIRECT=true
DJANGO_SECURE_HSTS_SECONDS=31536000
DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS=true
DJANGO_SECURE_HSTS_PRELOAD=true
DJANGO_SESSION_COOKIE_SECURE=true
DJANGO_CSRF_COOKIE_SECURE=true
```

If TLS is terminated *at* the backend container, set `DJANGO_SECURE_SSL_REDIRECT=false` to avoid a redirect loop and terminate TLS in your proxy instead.

## Health checks

| Endpoint | Use |
| --- | --- |
| `/api/health/live/` | Liveness: process is up, no database access |
| `/api/health/ready/` | Readiness: database responds; returns 503 otherwise |
| `/api/health/` | Combined status for humans and dashboards |

The Compose backend healthcheck uses `/api/health/ready/`, and the frontend healthcheck uses `/healthz`.

## Static files and media

- WhiteNoise serves Django admin static files from the backend image.
- Nginx serves the compiled React assets and proxies `/api/`.
- Media uploads currently use local filesystem storage. For multi-replica deployments, mount a shared volume or configure object storage before enabling uploads.

## Operations checklist

- [ ] Set a unique `DJANGO_SECRET_KEY`; never use the demo default.
- [ ] Disable `DEMO_ACCOUNT_ENABLED` and `SEED_DEMO`.
- [ ] Restrict `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and `CSRF_TRUSTED_ORIGINS` to real domains.
- [ ] Use PostgreSQL with backups and point-in-time recovery.
- [ ] Keep `AI_PROVIDER=mock` unless a real provider key and spend controls are configured.
- [ ] Run behind TLS and verify HSTS.
- [ ] Monitor `/api/health/ready/` and the backend logs.
- [ ] Run `docker compose build` and the CI workflow on every release.
- [ ] Test restore procedures, not only backups.

## CI/CD

`.github/workflows/ci.yml` validates the repository before deployment:

1. Backend lint, Django checks, migration drift, 93 tests, coverage floor, and OpenAPI schema validation.
2. Frontend lint, application/E2E type-checks, unit tests, and production build.
3. Playwright browser tests against a seeded SQLite database.
4. Docker image builds for both services.

A deployment pipeline can promote the same image after these jobs pass.
