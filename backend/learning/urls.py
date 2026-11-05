from django.urls import path

from .views import (
    AskTutorView,
    GenerateLessonView,
    LessonDetailView,
    LessonListView,
    ProgressSummaryView,
    SaveLessonView,
    SubmitQuizView,
)

urlpatterns = [
    path("lessons/", LessonListView.as_view(), name="lesson-list"),
    path("lessons/generate/", GenerateLessonView.as_view(), name="lesson-generate"),
    path("lessons/<int:pk>/", LessonDetailView.as_view(), name="lesson-detail"),
    path("lessons/<int:pk>/save/", SaveLessonView.as_view(), name="lesson-save"),
    path("lessons/<int:pk>/ask/", AskTutorView.as_view(), name="lesson-ask"),
    path(
        "lessons/<int:pk>/quiz/submit/",
        SubmitQuizView.as_view(),
        name="lesson-quiz-submit",
    ),
    path("progress/", ProgressSummaryView.as_view(), name="progress-summary"),
]
