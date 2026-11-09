from django.conf import settings
from django.db import models

from .querysets import LessonQuerySet


class Lesson(models.Model):
    class Difficulty(models.TextChoices):
        BEGINNER = "beginner", "Beginner"
        INTERMEDIATE = "intermediate", "Intermediate"
        ADVANCED = "advanced", "Advanced"

    class Provider(models.TextChoices):
        MOCK = "mock", "Curated"
        OPENAI = "openai", "AI"
        FALLBACK = "fallback", "Curated fallback"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lessons"
    )
    topic = models.ForeignKey(
        "catalog.Topic",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="lessons",
    )
    subject = models.ForeignKey(
        "catalog.Subject",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="lessons",
    )
    title = models.CharField(max_length=140)
    subject_name = models.CharField(max_length=80)
    difficulty = models.CharField(
        max_length=20, choices=Difficulty.choices, default=Difficulty.INTERMEDIATE
    )
    summary = models.TextField()
    sections = models.JSONField(default=list)
    objectives = models.JSONField(default=list)
    prerequisites = models.JSONField(default=list)
    visualization_key = models.SlugField(max_length=60)
    visualization_params = models.JSONField(default=dict)
    visualization_caption = models.CharField(max_length=240, blank=True)
    related_topics = models.JSONField(default=list)
    provider = models.CharField(
        max_length=20, choices=Provider.choices, default=Provider.MOCK
    )
    model_name = models.CharField(max_length=80, blank=True)
    estimated_minutes = models.PositiveSmallIntegerField(default=10)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = LessonQuerySet.as_manager()

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"]),
            models.Index(fields=["user", "topic"]),
        ]

    def __str__(self):
        return f"{self.title} for {self.user.email}"


class SavedLesson(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_lessons"
    )
    lesson = models.ForeignKey(
        Lesson, on_delete=models.CASCADE, related_name="saved_by"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "lesson"], name="unique_saved_lesson_per_user"
            )
        ]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.lesson.title} saved by {self.user.email}"


class TutorMessage(models.Model):
    class Role(models.TextChoices):
        USER = "user", "User"
        ASSISTANT = "assistant", "Assistant"

    lesson = models.ForeignKey(
        Lesson, on_delete=models.CASCADE, related_name="messages"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="tutor_messages"
    )
    role = models.CharField(max_length=20, choices=Role.choices)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [models.Index(fields=["lesson", "created_at"])]

    def __str__(self):
        return f"{self.role}: {self.content[:50]}"


class Quiz(models.Model):
    lesson = models.OneToOneField(
        Lesson, on_delete=models.CASCADE, related_name="quiz"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Quiz for {self.lesson.title}"


class Question(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="questions")
    order = models.PositiveSmallIntegerField(default=0)
    prompt = models.TextField()
    options = models.JSONField(default=list)
    answer_index = models.PositiveSmallIntegerField(default=0)
    explanation = models.TextField(blank=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.prompt[:70]


class QuizAttempt(models.Model):
    quiz = models.ForeignKey(
        Quiz, on_delete=models.CASCADE, related_name="attempts"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="quiz_attempts"
    )
    score = models.PositiveSmallIntegerField(default=0)
    total = models.PositiveSmallIntegerField(default=0)
    answers = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["user", "-created_at"])]

    def __str__(self):
        return f"{self.score}/{self.total} on {self.quiz.lesson.title}"

    @property
    def percent(self):
        if not self.total:
            return 0
        return round((self.score / self.total) * 100)
