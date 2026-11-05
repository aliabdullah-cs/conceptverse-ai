from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Prefetch
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Lesson, QuizAttempt, SavedLesson, TutorMessage
from .serializers import (
    AskTutorSerializer,
    GenerateLessonSerializer,
    LessonDetailSerializer,
    LessonListSerializer,
    QuizSubmitSerializer,
    TutorMessageSerializer,
)
from .services import (
    ask_tutor,
    generate_lesson_for_user,
    progress_summary,
    save_toggle,
    submit_quiz_attempt,
)
from .throttles import AiThrottle


def lesson_queryset(user):
    return (
        Lesson.objects.filter(user=user)
        .select_related("subject", "topic", "quiz")
        .prefetch_related(
            Prefetch(
                "saved_by",
                queryset=SavedLesson.objects.filter(user=user),
                to_attr="user_saves",
            ),
            Prefetch(
                "quiz__attempts",
                queryset=QuizAttempt.objects.filter(user=user).order_by("-created_at"),
                to_attr="user_attempts",
            ),
            Prefetch(
                "messages",
                queryset=TutorMessage.objects.order_by("created_at"),
                to_attr="message_list",
            ),
            "quiz__questions",
        )
    )


class LessonListView(generics.ListAPIView):
    serializer_class = LessonListSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = lesson_queryset(self.request.user)
        params = self.request.query_params
        if params.get("saved", "").lower() in {"1", "true", "yes"}:
            queryset = queryset.filter(saved_by__user=self.request.user)
        if params.get("subject"):
            queryset = queryset.filter(subject__slug=params["subject"])
        if params.get("difficulty"):
            queryset = queryset.filter(difficulty=params["difficulty"])
        if params.get("search"):
            search = params["search"]
            queryset = queryset.filter(title__icontains=search)
        return queryset.order_by("-created_at")


class GenerateLessonView(APIView):
    throttle_classes = [AiThrottle]

    def post(self, request):
        serializer = GenerateLessonSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            lesson, created = generate_lesson_for_user(
                user=request.user,
                topic_title=data["topic"],
                subject_slug=data.get("subject_slug"),
                difficulty=data["difficulty"],
                force=data.get("force", False),
            )
        except DjangoValidationError as exc:
            detail = (
                exc.message_dict
                if hasattr(exc, "message_dict")
                else {"detail": exc.messages}
            )
            raise ValidationError(detail) from exc

        lesson = lesson_queryset(request.user).get(pk=lesson.pk)
        response = Response(
            LessonDetailSerializer(lesson, context={"request": request}).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
        response["Location"] = f"/api/lessons/{lesson.pk}/"
        return response


class LessonDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = LessonDetailSerializer

    def get_queryset(self):
        return lesson_queryset(self.request.user)


class SaveLessonView(APIView):
    def post(self, request, pk):
        lesson = generics.get_object_or_404(
            Lesson.objects.filter(user=request.user), pk=pk
        )
        saved, _ = save_toggle(request.user, lesson)
        return Response({"saved": saved})


class AskTutorView(APIView):
    throttle_classes = [AiThrottle]

    def post(self, request, pk):
        lesson = generics.get_object_or_404(
            Lesson.objects.filter(user=request.user), pk=pk
        )
        serializer = AskTutorSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_message, assistant_message, provider = ask_tutor(
            request.user, lesson, serializer.validated_data["question"]
        )
        return Response(
            {
                "user_message": TutorMessageSerializer(user_message).data,
                "assistant_message": TutorMessageSerializer(assistant_message).data,
                "provider": provider,
            },
            status=status.HTTP_201_CREATED,
        )


class SubmitQuizView(APIView):
    def post(self, request, pk):
        lesson = generics.get_object_or_404(
            Lesson.objects.filter(user=request.user).select_related("quiz"), pk=pk
        )
        quiz = getattr(lesson, "quiz", None)
        if quiz is None:
            raise ValidationError({"detail": "This lesson has no quiz."})
        serializer = QuizSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            attempt, results = submit_quiz_attempt(
                quiz, request.user, serializer.validated_data["answers"]
            )
        except DjangoValidationError as exc:
            detail = (
                exc.message_dict
                if hasattr(exc, "message_dict")
                else {"detail": exc.messages}
            )
            raise ValidationError(detail) from exc
        return Response(
            {
                "attempt_id": attempt.id,
                "score": attempt.score,
                "total": attempt.total,
                "percent": attempt.percent,
                "results": results,
            },
            status=status.HTTP_201_CREATED,
        )


class ProgressSummaryView(APIView):
    def get(self, request):
        return Response(progress_summary(request.user))
