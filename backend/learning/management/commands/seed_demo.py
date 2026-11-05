from datetime import timedelta

from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from learning.models import Lesson, QuizAttempt, SavedLesson
from learning.services import generate_lesson_for_user, submit_quiz_attempt


DEMO_LESSONS = [
    ("Binary Search", "computer-science", "beginner", 0, 3, "all"),
    ("Projectile Motion", "physics", "beginner", 1, 2, "mixed"),
    ("Quadratic Functions", "mathematics", "beginner", 2, 1, "mixed"),
    ("Breadth-First Search", "computer-science", "intermediate", 4, None, None),
]


class Command(BaseCommand):
    help = "Create the demo learner, lessons, quiz attempts, and saves."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete the demo learner's existing lessons before reseeding.",
        )

    def handle(self, *args, **options):
        email = settings.DEMO_ACCOUNT_EMAIL
        password = settings.DEMO_ACCOUNT_PASSWORD
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "display_name": "Ayesha Khan",
                "role": User.Role.STUDENT,
                "avatar_color": "#22d3ee",
                "preferred_difficulty": User.Difficulty.INTERMEDIATE,
            },
        )
        if created:
            user.set_password(password)
            user.save(update_fields=["password"])
            self.stdout.write(self.style.SUCCESS(f"Created demo user {email}."))
        else:
            user.set_password(password)
            user.save(update_fields=["password"])

        if options["reset"]:
            Lesson.objects.filter(user=user).delete()
            self.stdout.write("Deleted existing demo lessons.")

        if Lesson.objects.filter(user=user).exists():
            self.stdout.write(
                self.style.WARNING(
                    "Demo lessons already exist. Use --reset to rebuild them."
                )
            )
            return

        for title, subject_slug, difficulty, days_ago, score, mode in DEMO_LESSONS:
            lesson, _ = generate_lesson_for_user(
                user=user,
                topic_title=title,
                subject_slug=subject_slug,
                difficulty=difficulty,
            )
            created_at = timezone.now() - timedelta(days=days_ago)
            Lesson.objects.filter(pk=lesson.pk).update(created_at=created_at)

            if score is not None:
                questions = list(lesson.quiz.questions.all())
                answers = []
                for index, question in enumerate(questions):
                    should_be_correct = mode == "all" or index < score
                    if should_be_correct:
                        answers.append(question.answer_index)
                    else:
                        answers.append((question.answer_index + 1) % 4)
                attempt, _ = submit_quiz_attempt(lesson.quiz, user, answers)
                QuizAttempt.objects.filter(pk=attempt.pk).update(
                    created_at=created_at + timedelta(minutes=18)
                )

            if title in {"Binary Search", "Projectile Motion"}:
                SavedLesson.objects.get_or_create(user=user, lesson=lesson)

            self.stdout.write(f"  prepared: {title}")

        self.stdout.write(
            self.style.SUCCESS(
                f"Demo ready. Sign in with {email} / {password}"
            )
        )
