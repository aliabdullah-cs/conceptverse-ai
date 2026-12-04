# Security Policy

## Supported Versions

| Version | Supported | Notes                            |
|---------|-----------|----------------------------------|
| main    | ✅        | Current development branch       |

## Reporting a Vulnerability

Please do **not** open a public issue for security vulnerabilities. Instead, contact the maintainer directly:

- Email: aliabdullahkhan36502@gmail.com
- GitHub: https://github.com/aliabdullah-cs

Include as much detail as you can: steps to reproduce, affected endpoints, and (if available) a suggested fix. We will acknowledge receipt within 72 hours and keep you informed as we investigate and patch.

## Security Design Summary

ConceptVerse AI is built with the following security boundaries:

- **AI output is never executed.** The model may only select an approved visualization key and supply parameters, which are server-side validated, sanitized, and clamped before rendering (`backend/catalog/visualizations.py`).
- **JWT authentication** with access/refresh rotation and token blacklisting on logout (`rest_framework_simplejwt.token_blacklist`).
- **Per-user ownership checks** on every lesson, quiz, tutor, and save request.
- **Rate limiting** on AI generation, login, and registration endpoints.
- **Parameterized ORM queries** throughout; no raw SQL with user input.
- **CORS and CSRF** restricted to explicitly trusted origins.
- **Security headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, referrer and cross-origin opener policies, HSTS in production.
- **Health/readiness probes** for container orchestration.

## Production Checklist

Before exposing the stack publicly, set these in your root `.env`:

```env
DJANGO_SECRET_KEY=<long-random-value>
DJANGO_DEBUG=false
DJANGO_ALLOWED_HOSTS=example.com
CORS_ALLOWED_ORIGINS=https://example.com
CSRF_TRUSTED_ORIGINS=https://example.com
DEMO_ACCOUNT_ENABLED=false
```

Also rotate the demo account credentials (`DEMO_ACCOUNT_EMAIL`, `DEMO_ACCOUNT_PASSWORD`) or disable demo access entirely.

## Scope

This policy covers the ConceptVerse AI application and its APIs. It does not cover third-party AI providers you connect via `AI_BASE_URL`; review your provider's own security terms.
