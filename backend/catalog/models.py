from django.db import models


class Subject(models.Model):
    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=90, unique=True)
    tagline = models.CharField(max_length=180, blank=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=30, default="sparkles")
    accent = models.CharField(max_length=7, default="#8b7cf6")
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class VisualizationTemplate(models.Model):
    class Engine(models.TextChoices):
        THREE_D = "3d", "3D"
        TWO_D = "2d", "2D"

    key = models.SlugField(max_length=60, unique=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    engine = models.CharField(
        max_length=10, choices=Engine.choices, default=Engine.THREE_D
    )
    accent = models.CharField(max_length=7, default="#8b7cf6")
    param_schema = models.JSONField(default=dict, blank=True)
    defaults = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Topic(models.Model):
    class Difficulty(models.TextChoices):
        BEGINNER = "beginner", "Beginner"
        INTERMEDIATE = "intermediate", "Intermediate"
        ADVANCED = "advanced", "Advanced"

    subject = models.ForeignKey(
        Subject, on_delete=models.CASCADE, related_name="topics"
    )
    title = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140)
    description = models.TextField()
    difficulty = models.CharField(
        max_length=20,
        choices=Difficulty.choices,
        default=Difficulty.BEGINNER,
    )
    visualization = models.ForeignKey(
        VisualizationTemplate,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="topics",
    )
    default_params = models.JSONField(default=dict, blank=True)
    tags = models.JSONField(default=list, blank=True)
    is_featured = models.BooleanField(default=False)
    estimated_minutes = models.PositiveSmallIntegerField(default=10)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["subject__order", "order", "title"]
        constraints = [
            models.UniqueConstraint(
                fields=["subject", "slug"], name="unique_topic_slug_per_subject"
            )
        ]
        indexes = [
            models.Index(fields=["subject", "difficulty"]),
            models.Index(fields=["is_featured"]),
        ]

    def __str__(self):
        return f"{self.title} ({self.subject.name})"
