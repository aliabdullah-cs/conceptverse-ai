"""Operational endpoints for container and load-balancer health checks."""

import logging

from django.conf import settings
from django.db import connection
from django.http import JsonResponse

logger = logging.getLogger("conceptverse")


def _payload(status: str, database: str) -> dict:
    return {
        "status": status,
        "service": "conceptverse-api",
        "version": getattr(settings, "APP_VERSION", "unknown"),
        "database": database,
    }


def liveness(request):
    """Cheap process check that does not touch the database."""
    response = JsonResponse(_payload("ok", "not-checked"))
    response["Cache-Control"] = "no-store"
    return response


def readiness(request):
    """Readiness probe: verifies the process and its database connection."""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
    except Exception:  # pragma: no cover - exercised by the failure test
        logger.exception("Readiness check failed: database unavailable")
        response = JsonResponse(_payload("unavailable", "error"), status=503)
    else:
        response = JsonResponse(_payload("ok", "ok"))
    response["Cache-Control"] = "no-store"
    return response
