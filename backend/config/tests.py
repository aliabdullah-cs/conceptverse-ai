from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APIClient


class HealthEndpointTests(TestCase):
    def test_readiness_reports_database_status(self):
        response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")
        self.assertEqual(response.json()["database"], "ok")
        self.assertEqual(response["Cache-Control"], "no-store")

    def test_liveness_does_not_require_a_database_query(self):
        response = self.client.get("/api/health/live/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["database"], "not-checked")

    def test_readiness_returns_503_when_the_database_is_unavailable(self):
        with patch(
            "config.views.connection.cursor", side_effect=RuntimeError("db down")
        ):
            response = self.client.get("/api/health/ready/")

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["status"], "unavailable")


class ApiDocumentationTests(TestCase):
    def test_openapi_schema_is_available(self):
        response = self.client.get("/api/schema/")

        self.assertEqual(response.status_code, 200)
        self.assertIn(b"openapi", response.content.lower())

    def test_swagger_ui_is_available(self):
        response = self.client.get("/api/docs/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "swagger")

    def test_protected_endpoints_are_still_enforced(self):
        response = APIClient().get("/api/lessons/")
        self.assertEqual(response.status_code, 401)
