from django.contrib import admin

from .models import Lesson, Question, Quiz, QuizAttempt, SavedLesson, TutorMessage


class QuestionInline(admin.TabularInline):
    model = Question
    extra = 0
    fields = ["order", "prompt", "options", "answer_index", "explanation"]


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "user",
        "subject_name",
        "difficulty",
        "provider",
        "created_at",
    ]
    list_filter = ["difficulty", "provider", "subject"]
    search_fields = ["title", "summary", "user__email"]
    readonly_fields = ["created_at", "updated_at"]


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    inlines = [QuestionInline]
    list_display = ["id", "lesson", "created_at"]


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "quiz", "score", "total", "created_at"]
    list_filter = ["created_at"]
    search_fields = ["user__email", "quiz__lesson__title"]


@admin.register(SavedLesson)
class SavedLessonAdmin(admin.ModelAdmin):
    list_display = ["user", "lesson", "created_at"]
    search_fields = ["user__email", "lesson__title"]


@admin.register(TutorMessage)
class TutorMessageAdmin(admin.ModelAdmin):
    list_display = ["lesson", "role", "user", "created_at"]
    list_filter = ["role"]
    search_fields = ["content", "lesson__title", "user__email"]
