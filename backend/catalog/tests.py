from django.core.management import call_command
from django.db import IntegrityError
from django.test import SimpleTestCase, TestCase
from rest_framework.test import APITestCase

from .models import Subject, Topic, VisualizationTemplate
from .visualizations import (
    VISUALIZATIONS,
    fallback_for_topic,
    match_topic_key,
    sanitize_visualization,
)


class CatalogSeedTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", verbosity=0)

    def test_expected_catalog_counts(self):
        self.assertEqual(Subject.objects.count(), 3)
        self.assertEqual(Topic.objects.count(), 19)
        self.assertEqual(VisualizationTemplate.objects.count(), 11)

    def test_every_topic_has_an_approved_visualization(self):
        for topic in Topic.objects.select_related("visualization"):
            self.assertIsNotNone(topic.visualization, topic.title)
            self.assertIn(topic.visualization.key, VISUALIZATIONS)

    def test_seeding_is_idempotent(self):
        call_command("seed_catalog", verbosity=0)

        self.assertEqual(Subject.objects.count(), 3)
        self.assertEqual(Topic.objects.count(), 19)
        self.assertEqual(VisualizationTemplate.objects.count(), 11)

    def test_topics_are_unique_per_subject(self):
        topic = Topic.objects.first()
        with self.assertRaises(IntegrityError):
            Topic.objects.create(
                subject=topic.subject,
                title=topic.title,
                slug=topic.slug,
                description="duplicate",
            )


class CatalogApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", verbosity=0)

    def test_subjects_are_public(self):
        response = self.client.get("/api/catalog/subjects/")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body), 3)
        self.assertEqual(body[0]["topic_count"], 12)

    def test_topics_are_public_and_include_visualization(self):
        response = self.client.get("/api/catalog/topics/")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body), 19)
        self.assertIn("visualization", body[0])
        self.assertIn("key", body[0]["visualization"])

    def test_topics_can_be_filtered_by_subject(self):
        response = self.client.get("/api/catalog/topics/?subject=physics")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body), 3)
        self.assertTrue(all(item["subject"]["slug"] == "physics" for item in body))

    def test_topics_can_be_filtered_by_difficulty(self):
        response = self.client.get("/api/catalog/topics/?difficulty=intermediate")

        self.assertEqual(response.status_code, 200)
        self.assertTrue(
            all(item["difficulty"] == "intermediate" for item in response.json())
        )

    def test_topics_can_be_searched(self):
        response = self.client.get("/api/catalog/topics/?search=binary")

        self.assertEqual(response.status_code, 200)
        titles = {item["title"] for item in response.json()}
        self.assertIn("Binary Search", titles)
        self.assertIn("Binary Search Trees", titles)

    def test_featured_filter(self):
        response = self.client.get("/api/catalog/topics/?featured=true")

        self.assertEqual(response.status_code, 200)
        self.assertTrue(all(item["is_featured"] for item in response.json()))

    def test_visualizations_are_public(self):
        response = self.client.get("/api/catalog/visualizations/")

        self.assertEqual(response.status_code, 200)
        keys = {item["key"] for item in response.json()}
        self.assertEqual(keys, set(VISUALIZATIONS))


class VisualizationSafetyTests(SimpleTestCase):
    def test_unknown_key_falls_back_to_approved_key(self):
        key, params = sanitize_visualization("evil-code-runner", {})

        self.assertEqual(key, "array-search")
        self.assertIn("array", params)

    def test_injection_strings_cannot_escape_the_schema(self):
        key, params = sanitize_visualization(
            "<script>alert(1)</script>",
            {"__proto__": {"polluted": True}, "target": "'; DROP TABLE x; --"},
        )

        self.assertEqual(key, "array-search")
        self.assertNotIn("__proto__", params)
        self.assertEqual(set(params), set(VISUALIZATIONS["array-search"]["params"]))
        self.assertIsInstance(params["target"], int)

    def test_numeric_params_are_clamped_to_the_schema(self):
        _, params = sanitize_visualization(
            "projectile",
            {"speed": 9999, "angle": -50, "gravity": 0.001, "height": 500},
        )

        self.assertEqual(params["speed"], 50.0)
        self.assertEqual(params["angle"], 5.0)
        self.assertEqual(params["gravity"], 1.6)
        self.assertEqual(params["height"], 30.0)

    def test_nan_and_invalid_numbers_fall_back_to_defaults(self):
        _, params = sanitize_visualization(
            "pendulum", {"length": float("nan"), "gravity": "heavy"}
        )

        self.assertEqual(params["length"], 2.0)
        self.assertEqual(params["gravity"], 9.8)

    def test_invalid_enum_falls_back_to_default(self):
        _, params = sanitize_visualization(
            "sorting", {"algorithm": "quantum-sort"}
        )
        self.assertEqual(params["algorithm"], "bubble")

    def test_int_list_is_sanitized_sorted_and_deduplicated(self):
        _, params = sanitize_visualization(
            "array-search",
            {"array": [99, 99, 99, 99, 99], "algorithm": "binary"},
        )

        self.assertEqual(params["array"], sorted(set(params["array"])))
        self.assertGreaterEqual(len(params["array"]), 5)
        self.assertTrue(all(1 <= value <= 99 for value in params["array"]))

    def test_int_list_extra_values_are_truncated(self):
        _, params = sanitize_visualization(
            "linked-list", {"values": list(range(1, 30))}
        )
        self.assertLessEqual(len(params["values"]), 8)

    def test_array_search_honours_size_limits(self):
        _, params = sanitize_visualization(
            "array-search", {"array": [1, 2, 3]}
        )
        self.assertGreaterEqual(len(params["array"]), 5)
        self.assertLessEqual(len(params["array"]), 12)

    def test_bool_accepts_common_string_forms(self):
        _, params = sanitize_visualization("unit-circle", {"show_wave": "yes"})
        self.assertTrue(params["show_wave"])

        _, params = sanitize_visualization("unit-circle", {"show_wave": "false"})
        self.assertFalse(params["show_wave"])

    def test_unknown_params_are_dropped(self):
        _, params = sanitize_visualization(
            "wave", {"amplitude": 1, "secret": "exfiltrate"}
        )
        self.assertNotIn("secret", params)


class TopicMatchingTests(SimpleTestCase):
    def test_known_titles_map_to_curated_keys(self):
        self.assertEqual(match_topic_key("Binary Search"), "binary-search")
        self.assertEqual(match_topic_key("Breadth-First Search"), "bfs")
        self.assertEqual(match_topic_key("The Unit Circle"), "unit-circle")
        self.assertEqual(match_topic_key("Simple Pendulum"), "pendulum")

    def test_unknown_titles_return_none(self):
        self.assertIsNone(match_topic_key("Quantum Entanglement"))

    def test_fallback_visualizations_match_subject(self):
        self.assertEqual(fallback_for_topic("physics", "Orbital Mechanics")[0], "projectile")
        self.assertEqual(fallback_for_topic("physics", "Damped Oscillation")[0], "wave")
        self.assertEqual(fallback_for_topic("mathematics", "Matrices")[0], "function-graph")
        self.assertEqual(fallback_for_topic("computer-science", "Hash Tables")[0], "array-search")
