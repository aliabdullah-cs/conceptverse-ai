from unittest.mock import patch

from django.core.cache import cache
from django.core.management import call_command
from django.test import SimpleTestCase
from rest_framework.test import APIClient, APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from catalog.seeds import TOPICS
from catalog.visualizations import VISUALIZATIONS, match_topic_key
from learning.ai.content import CURATED, curated_lesson
from learning.ai.providers import AIProviderError, extract_json
from learning.ai.schemas import GeneratedLesson
from learning.ai.service import generate_lesson_content
from learning.models import Lesson, QuizAttempt, SavedLesson, TutorMessage
from learning.services import generate_lesson_for_user, submit_quiz_attempt


def auth_client(user):
    client = APIClient()
    token = RefreshToken.for_user(user).access_token
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


class LessonApiTestCase(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", verbosity=0)

    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user(
            email="learner@example.com",
            password="StrongPass123!",
            display_name="Learner One",
        )
        self.client = auth_client(self.user)

    def generate(self, topic="Binary Search", **overrides):
        payload = {
            "topic": topic,
            "subject_slug": "computer-science",
            "difficulty": "beginner",
            **overrides,
        }
        return self.client.post("/api/lessons/generate/", payload, format="json")


class LessonGenerationTests(LessonApiTestCase):
    def test_generation_requires_authentication(self):
        response = APIClient().post(
            "/api/lessons/generate/",
            {"topic": "Binary Search", "difficulty": "beginner"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_generation_creates_lesson_quiz_and_starter_message(self):
        response = self.generate()

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["title"], "Binary Search")
        self.assertEqual(body["provider"], "mock")
        self.assertGreaterEqual(len(body["sections"]), 2)
        self.assertGreaterEqual(len(body["objectives"]), 2)
        self.assertIn(body["visualization"]["key"], VISUALIZATIONS)
        self.assertEqual(body["related_topics"], ["Linear Search", "Binary Search Trees", "Sorting Algorithms"])

        lesson = Lesson.objects.get(pk=body["id"])
        self.assertEqual(lesson.user, self.user)
        self.assertEqual(lesson.quiz.questions.count(), 3)
        self.assertEqual(lesson.messages.count(), 1)
        self.assertEqual(lesson.messages.first().role, TutorMessage.Role.ASSISTANT)

    def test_quiz_questions_do_not_leak_answers(self):
        body = self.generate().json()
        questions = body["quiz"]["questions"]

        self.assertTrue(questions)
        for question in questions:
            self.assertEqual(set(question), {"id", "prompt", "options"})
            self.assertNotIn("answer_index", question)
            self.assertNotIn("explanation", question)

    def test_generation_is_idempotent_for_same_topic_and_difficulty(self):
        first = self.generate()
        second = self.generate()

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(first.json()["id"], second.json()["id"])
        self.assertEqual(Lesson.objects.filter(user=self.user).count(), 1)

    def test_force_regenerates_a_new_lesson(self):
        first = self.generate()
        second = self.generate(force=True)

        self.assertEqual(second.status_code, 201)
        self.assertNotEqual(first.json()["id"], second.json()["id"])
        self.assertEqual(Lesson.objects.filter(user=self.user).count(), 2)

    def test_different_difficulty_creates_a_new_lesson(self):
        first = self.generate(difficulty="beginner")
        second = self.generate(difficulty="advanced")

        self.assertEqual(second.status_code, 201)
        self.assertNotEqual(first.json()["id"], second.json()["id"])

    def test_custom_topic_uses_generic_curated_lesson(self):
        response = self.generate(topic="Hash Tables", difficulty="intermediate")

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["title"], "Hash Tables")
        self.assertIn("Hash Tables", body["summary"])
        self.assertIn(body["visualization"]["key"], VISUALIZATIONS)
        self.assertEqual(len(body["quiz"]["questions"]), 3)

    def test_unknown_subject_falls_back_to_first_subject(self):
        response = self.generate(subject_slug="astrology")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["subject_name"], "Computer Science")

    def test_blank_topic_is_rejected(self):
        response = self.generate(topic="x")
        self.assertEqual(response.status_code, 400)

    def test_invalid_difficulty_is_rejected(self):
        response = self.generate(difficulty="impossible")
        self.assertEqual(response.status_code, 400)

    def test_lesson_list_only_contains_own_lessons(self):
        self.generate()
        other = User.objects.create_user(
            email="other@example.com", password="StrongPass123!", display_name="Other"
        )
        generate_lesson_for_user(
            user=other,
            topic_title="Projectile Motion",
            subject_slug="physics",
            difficulty="beginner",
        )

        response = self.client.get("/api/lessons/")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["count"], 1)
        self.assertEqual(len(body["results"]), 1)
        self.assertEqual(body["results"][0]["title"], "Binary Search")


class LessonOwnershipTests(LessonApiTestCase):
    def setUp(self):
        super().setUp()
        self.lesson, _ = generate_lesson_for_user(
            user=self.user,
            topic_title="Binary Search",
            subject_slug="computer-science",
            difficulty="beginner",
        )
        self.other = User.objects.create_user(
            email="intruder@example.com",
            password="StrongPass123!",
            display_name="Intruder",
        )
        self.other_client = auth_client(self.other)

    def test_other_user_cannot_read_lesson(self):
        self.assertEqual(
            self.other_client.get(f"/api/lessons/{self.lesson.id}/").status_code, 404
        )

    def test_other_user_cannot_delete_lesson(self):
        response = self.other_client.delete(f"/api/lessons/{self.lesson.id}/")
        self.assertEqual(response.status_code, 404)
        self.assertTrue(Lesson.objects.filter(pk=self.lesson.pk).exists())

    def test_other_user_cannot_save_lesson(self):
        response = self.other_client.post(f"/api/lessons/{self.lesson.id}/save/")
        self.assertEqual(response.status_code, 404)
        self.assertFalse(SavedLesson.objects.filter(user=self.other).exists())

    def test_other_user_cannot_ask_tutor(self):
        response = self.other_client.post(
            f"/api/lessons/{self.lesson.id}/ask/",
            {"question": "What is the answer?"},
            format="json",
        )
        self.assertEqual(response.status_code, 404)
        self.assertFalse(TutorMessage.objects.filter(user=self.other).exists())

    def test_other_user_cannot_submit_quiz(self):
        response = self.other_client.post(
            f"/api/lessons/{self.lesson.id}/quiz/submit/",
            {"answers": [0, 0, 0]},
            format="json",
        )
        self.assertEqual(response.status_code, 404)
        self.assertFalse(QuizAttempt.objects.filter(user=self.other).exists())


class TutorTests(LessonApiTestCase):
    def setUp(self):
        super().setUp()
        self.lesson, _ = generate_lesson_for_user(
            user=self.user,
            topic_title="Binary Search",
            subject_slug="computer-science",
            difficulty="beginner",
        )

    def test_tutor_returns_a_grounded_answer(self):
        response = self.client.post(
            f"/api/lessons/{self.lesson.id}/ask/",
            {"question": "Can you simplify this lesson?"},
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["provider"], "mock")
        self.assertTrue(body["assistant_message"]["content"])
        self.assertEqual(
            TutorMessage.objects.filter(lesson=self.lesson).count(), 3
        )

    def test_empty_question_is_rejected(self):
        response = self.client.post(
            f"/api/lessons/{self.lesson.id}/ask/",
            {"question": ""},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_tutor_history_is_returned_with_the_lesson(self):
        self.client.post(
            f"/api/lessons/{self.lesson.id}/ask/",
            {"question": "Give me a real-world example."},
            format="json",
        )
        response = self.client.get(f"/api/lessons/{self.lesson.id}/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["messages"]), 3)


class QuizTests(LessonApiTestCase):
    def setUp(self):
        super().setUp()
        response = self.generate()
        self.lesson_id = response.json()["id"]
        self.lesson = Lesson.objects.get(pk=self.lesson_id)
        self.questions = list(self.lesson.quiz.questions.all())

    def test_all_correct_answers_score_full_marks(self):
        answers = [question.answer_index for question in self.questions]
        response = self.client.post(
            f"/api/lessons/{self.lesson_id}/quiz/submit/",
            {"answers": answers},
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["score"], len(self.questions))
        self.assertEqual(body["total"], len(self.questions))
        self.assertEqual(body["percent"], 100)
        self.assertTrue(all(result["is_correct"] for result in body["results"]))
        self.assertTrue(all(result["explanation"] for result in body["results"]))
        self.assertTrue(
            QuizAttempt.objects.filter(
                user=self.user, quiz=self.lesson.quiz
            ).exists()
        )

    def test_partial_answers_return_correct_indexes_and_explanations(self):
        answers = [(question.answer_index + 1) % 4 for question in self.questions]
        response = self.client.post(
            f"/api/lessons/{self.lesson_id}/quiz/submit/",
            {"answers": answers},
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["score"], 0)
        for result, question in zip(body["results"], self.questions, strict=True):
            self.assertEqual(result["correct_index"], question.answer_index)
            self.assertEqual(result["chosen_index"], (question.answer_index + 1) % 4)
            self.assertFalse(result["is_correct"])
            self.assertTrue(result["explanation"])

    def test_answer_count_must_match_question_count(self):
        response = self.client.post(
            f"/api/lessons/{self.lesson_id}/quiz/submit/",
            {"answers": [0]},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_answer_index_must_be_in_range(self):
        response = self.client.post(
            f"/api/lessons/{self.lesson_id}/quiz/submit/",
            {"answers": [9, 9, 9]},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_best_score_is_preserved_across_attempts(self):
        wrong = [(question.answer_index + 1) % 4 for question in self.questions]
        correct = [question.answer_index for question in self.questions]

        self.client.post(
            f"/api/lessons/{self.lesson_id}/quiz/submit/",
            {"answers": wrong},
            format="json",
        )
        self.client.post(
            f"/api/lessons/{self.lesson_id}/quiz/submit/",
            {"answers": correct},
            format="json",
        )

        body = self.client.get(f"/api/lessons/{self.lesson_id}/").json()
        self.assertEqual(body["quiz"]["attempt_count"], 2)
        self.assertEqual(body["quiz"]["best_score"], 100)
        self.assertEqual(body["quiz"]["last_score"], 100)

    def test_submit_endpoint_requires_authentication(self):
        response = APIClient().post(
            f"/api/lessons/{self.lesson_id}/quiz/submit/",
            {"answers": [0, 0, 0]},
            format="json",
        )
        self.assertEqual(response.status_code, 401)


class SaveAndProgressTests(LessonApiTestCase):
    def setUp(self):
        super().setUp()
        self.lesson, _ = generate_lesson_for_user(
            user=self.user,
            topic_title="Binary Search",
            subject_slug="computer-science",
            difficulty="beginner",
        )

    def test_save_toggles_and_filters(self):
        first = self.client.post(f"/api/lessons/{self.lesson.id}/save/")
        self.assertEqual(first.status_code, 200)
        self.assertTrue(first.json()["saved"])
        self.assertEqual(
            len(self.client.get("/api/lessons/?saved=true").json()["results"]), 1
        )

        second = self.client.post(f"/api/lessons/{self.lesson.id}/save/")
        self.assertFalse(second.json()["saved"])
        self.assertEqual(
            len(self.client.get("/api/lessons/?saved=true").json()["results"]), 0
        )
        self.assertFalse(SavedLesson.objects.filter(user=self.user).exists())

    def test_empty_progress_summary(self):
        response = self.client.get("/api/progress/")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["lessons"], 1)
        self.assertEqual(body["saved"], 0)
        self.assertEqual(body["quizzes_taken"], 0)
        self.assertEqual(body["average_score"], 0)
        self.assertEqual(len(body["weekly_activity"]), 7)
        self.assertEqual(body["streak_days"], 1)

    def test_progress_reflects_quiz_attempts(self):
        questions = list(self.lesson.quiz.questions.all())
        submit_quiz_attempt(
            self.lesson.quiz,
            self.user,
            [question.answer_index for question in questions],
        )
        SavedLesson.objects.create(user=self.user, lesson=self.lesson)

        body = self.client.get("/api/progress/").json()
        self.assertEqual(body["lessons"], 1)
        self.assertEqual(body["saved"], 1)
        self.assertEqual(body["quizzes_taken"], 1)
        self.assertEqual(body["average_score"], 100)
        self.assertEqual(body["best_score"], 100)
        self.assertEqual(body["topics_explored"], 1)
        self.assertEqual(body["subjects"][0]["name"], "Computer Science")
        self.assertEqual(body["subjects"][0]["average_score"], 100)
        self.assertEqual(body["recent"][0]["score"], 100)

    def test_progress_requires_authentication(self):
        self.assertEqual(APIClient().get("/api/progress/").status_code, 401)


class AiFallbackTests(LessonApiTestCase):
    def fake_payload(self, **visualization_overrides):
        payload = curated_lesson("Binary Search", "computer-science", "binary-search")
        payload["visualization"].update(visualization_overrides)
        return payload

    def test_provider_error_falls_back_to_curated_content(self):
        class BrokenProvider:
            def generate_lesson(self, **kwargs):
                raise AIProviderError("upstream timeout")

        with patch("learning.ai.service.get_provider", return_value=BrokenProvider()):
            response = self.generate()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["provider"], "fallback")
        self.assertGreaterEqual(len(response.json()["sections"]), 3)

    def test_malformed_payload_falls_back_to_curated_content(self):
        class MalformedProvider:
            def generate_lesson(self, **kwargs):
                return {"summary": "too short", "sections": [], "quiz": []}

        with patch(
            "learning.ai.service.get_provider", return_value=MalformedProvider()
        ):
            response = self.generate()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["provider"], "fallback")
        self.assertIn(response.json()["visualization"]["key"], VISUALIZATIONS)

    def test_ai_cannot_select_an_unapproved_visualization(self):
        payload = curated_lesson("Binary Search", "computer-science", "binary-search")
        payload["visualization"] = {
            "key": "shell-exec",
            "params": {"array": [100000, -5, "nope", 44]},
            "caption": "Injected.",
        }

        class InjectingProvider:
            def generate_lesson(self, **kwargs):
                return payload

        with patch(
            "learning.ai.service.get_provider", return_value=InjectingProvider()
        ):
            response = self.generate()

        self.assertEqual(response.status_code, 201)
        visualization = response.json()["visualization"]
        self.assertIn(visualization["key"], VISUALIZATIONS)
        self.assertNotIn("shell-exec", str(visualization["key"]))
        self.assertTrue(
            all(1 <= value <= 99 for value in visualization["params"]["array"])
        )

    def test_ai_parameters_are_clamped(self):
        payload = curated_lesson("Binary Search", "computer-science", "binary-search")
        payload["visualization"] = {
            "key": "projectile",
            "params": {
                "speed": 1e9,
                "angle": -100,
                "gravity": 0,
                "height": 1e9,
            },
            "caption": "Extreme.",
        }

        class ExtremeParamsProvider:
            def generate_lesson(self, **kwargs):
                return payload

        with patch(
            "learning.ai.service.get_provider", return_value=ExtremeParamsProvider()
        ):
            response = self.generate()

        params = response.json()["visualization"]["params"]
        self.assertEqual(params["speed"], 50.0)
        self.assertEqual(params["angle"], 5.0)
        self.assertEqual(params["gravity"], 1.6)
        self.assertEqual(params["height"], 30.0)

    def test_valid_ai_lesson_is_used(self):
        class WorkingProvider:
            def generate_lesson(self, **kwargs):
                payload = curated_lesson(
                    "Binary Search", "computer-science", "binary-search"
                )
                payload["visualization"] = {
                    "key": "array-search",
                    "params": {"array": [2, 4, 6, 8, 10, 12], "target": 8},
                    "caption": "AI-chosen lab.",
                }
                return payload

        with patch("learning.ai.service.get_provider", return_value=WorkingProvider()):
            response = self.generate()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["provider"], "openai")
        self.assertEqual(
            response.json()["visualization"]["params"]["array"],
            [2, 4, 6, 8, 10, 12],
        )


class ProviderParsingTests(SimpleTestCase):
    def test_extracts_plain_json(self):
        self.assertEqual(extract_json('{"a": 1}'), {"a": 1})

    def test_extracts_fenced_json(self):
        text = '```json\n{"a": 1, "b": [2]}\n```'
        self.assertEqual(extract_json(text), {"a": 1, "b": [2]})

    def test_extracts_json_surrounded_by_prose(self):
        text = 'Here is the lesson:\n{"a": 1}\nThanks!'
        self.assertEqual(extract_json(text), {"a": 1})

    def test_empty_response_raises(self):
        with self.assertRaises(AIProviderError):
            extract_json("   ")

    def test_invalid_json_raises(self):
        with self.assertRaises(AIProviderError):
            extract_json("{not-json}")


class CuratedContentTests(SimpleTestCase):
    def test_every_catalog_topic_has_curated_content(self):
        self.assertEqual(len(TOPICS), 19)
        for topic in TOPICS:
            content = curated_lesson(
                topic["title"], topic["subject"], match_topic_key(topic["title"])
            )
            self.assertIsNotNone(content, topic["title"])

    def test_all_curated_lessons_validate_and_sanitize(self):
        self.assertEqual(len(CURATED), 19)
        for topic in TOPICS:
            content, _, _ = generate_lesson_content(
                topic_title=topic["title"],
                subject_name="Test Subject",
                subject_slug=topic["subject"],
                difficulty=topic["difficulty"],
                description=topic["description"],
                topic_key=match_topic_key(topic["title"]),
            )
            self.assertIsInstance(content, GeneratedLesson)
            self.assertIn(content.visualization.key, VISUALIZATIONS)
            self.assertGreaterEqual(len(content.sections), 2)
            self.assertGreaterEqual(len(content.quiz), 2)
            self.assertTrue(content.related_topics, topic["title"])

    def test_generic_lesson_validates_for_unknown_topic(self):
        content, provider, _ = generate_lesson_content(
            topic_title="Hash Tables",
            subject_name="Computer Science",
            subject_slug="computer-science",
            difficulty="intermediate",
            description="A key-value structure.",
        )
        self.assertEqual(provider, "mock")
        self.assertIn(content.visualization.key, VISUALIZATIONS)
        self.assertEqual(len(content.quiz), 3)


class LessonPaginationTests(LessonApiTestCase):
    def setUp(self):
        super().setUp()
        for index in range(13):
            Lesson.objects.create(
                user=self.user,
                title=f"Lesson {index:02d}",
                subject_name="Computer Science",
                summary="A paginated lesson.",
                visualization_key="array-search",
            )

    def test_lesson_list_is_paginated(self):
        response = self.client.get("/api/lessons/")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["count"], 13)
        self.assertEqual(len(body["results"]), 12)
        self.assertIsNotNone(body["next"])

    def test_page_size_query_parameter_is_supported(self):
        response = self.client.get("/api/lessons/?page_size=5")

        self.assertEqual(len(response.json()["results"]), 5)

    def test_page_size_is_capped(self):
        response = self.client.get("/api/lessons/?page_size=500")

        self.assertEqual(len(response.json()["results"]), 13)
