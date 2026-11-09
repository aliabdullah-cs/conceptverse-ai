from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from catalog.visualizations import VISUALIZATIONS

from .models import (
    Lesson,
    Question,
    QuizAttempt,
    SavedLesson,
    TutorMessage,
)


class PublicQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ["id", "prompt", "options"]


class VisualizationSerializer(serializers.Serializer):
    key = serializers.CharField()
    name = serializers.CharField()
    engine = serializers.CharField()
    accent = serializers.CharField()
    params = serializers.DictField()
    caption = serializers.CharField(allow_blank=True)


class LessonQuizSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    questions = PublicQuestionSerializer(many=True)
    attempt_count = serializers.IntegerField()
    best_score = serializers.IntegerField(allow_null=True)
    last_score = serializers.IntegerField(allow_null=True)


class SaveToggleSerializer(serializers.Serializer):
    saved = serializers.BooleanField()


class QuizAnswerResultSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    chosen_index = serializers.IntegerField()
    correct_index = serializers.IntegerField()
    is_correct = serializers.BooleanField()
    explanation = serializers.CharField(allow_blank=True)


class QuizResultSerializer(serializers.Serializer):
    attempt_id = serializers.IntegerField()
    score = serializers.IntegerField()
    total = serializers.IntegerField()
    percent = serializers.IntegerField()
    results = QuizAnswerResultSerializer(many=True)


class WeeklyActivitySerializer(serializers.Serializer):
    date = serializers.DateField()
    label = serializers.CharField()
    count = serializers.IntegerField()


class SubjectProgressSerializer(serializers.Serializer):
    name = serializers.CharField()
    slug = serializers.CharField()
    accent = serializers.CharField()
    lessons = serializers.IntegerField()
    average_score = serializers.IntegerField()


class RecentActivitySerializer(serializers.Serializer):
    lesson_id = serializers.IntegerField()
    title = serializers.CharField()
    subject = serializers.CharField()
    score = serializers.IntegerField(allow_null=True)
    created_at = serializers.DateTimeField()


class ProgressSummarySerializer(serializers.Serializer):
    lessons = serializers.IntegerField()
    saved = serializers.IntegerField()
    quizzes_taken = serializers.IntegerField()
    average_score = serializers.IntegerField()
    best_score = serializers.IntegerField()
    streak_days = serializers.IntegerField()
    topics_explored = serializers.IntegerField()
    weekly_activity = WeeklyActivitySerializer(many=True)
    subjects = SubjectProgressSerializer(many=True)
    recent = RecentActivitySerializer(many=True)


class TutorMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = TutorMessage
        fields = ["id", "role", "content", "created_at"]


class TutorResponseSerializer(serializers.Serializer):
    user_message = TutorMessageSerializer()
    assistant_message = TutorMessageSerializer()
    provider = serializers.CharField()


class LessonListSerializer(serializers.ModelSerializer):
    subject_slug = serializers.SerializerMethodField()
    subject_accent = serializers.SerializerMethodField()
    saved = serializers.SerializerMethodField()
    best_score = serializers.SerializerMethodField()
    quiz_id = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "subject_name",
            "subject_slug",
            "subject_accent",
            "difficulty",
            "summary",
            "visualization_key",
            "estimated_minutes",
            "provider",
            "created_at",
            "saved",
            "best_score",
            "quiz_id",
        ]

    def _attempts(self, obj):
        quiz = getattr(obj, "quiz", None)
        if quiz is None:
            return []
        prefetched = getattr(quiz, "user_attempts", None)
        if prefetched is not None:
            return prefetched
        user = self.context.get("request").user
        return list(quiz.attempts.filter(user=user))

    def get_subject_slug(self, obj) -> str:
        return obj.subject.slug if obj.subject else ""

    def get_subject_accent(self, obj) -> str:
        return obj.subject.accent if obj.subject else "#8b7cf6"

    def get_saved(self, obj) -> bool:
        prefetched = getattr(obj, "user_saves", None)
        if prefetched is not None:
            return bool(prefetched)
        request = self.context.get("request")
        return SavedLesson.objects.filter(user=request.user, lesson=obj).exists()

    def get_best_score(self, obj) -> int | None:
        attempts = self._attempts(obj)
        if not attempts:
            return None
        return max(attempt.percent for attempt in attempts)

    def get_quiz_id(self, obj) -> int | None:
        quiz = getattr(obj, "quiz", None)
        return quiz.id if quiz else None


class LessonDetailSerializer(LessonListSerializer):
    visualization = serializers.SerializerMethodField()
    quiz = serializers.SerializerMethodField()
    messages = serializers.SerializerMethodField()

    class Meta(LessonListSerializer.Meta):
        fields = LessonListSerializer.Meta.fields + [
            "objectives",
            "prerequisites",
            "sections",
            "visualization",
            "visualization_caption",
            "related_topics",
            "quiz",
            "messages",
            "model_name",
            "topic",
        ]

    @extend_schema_field(VisualizationSerializer)
    def get_visualization(self, obj):
        spec = VISUALIZATIONS.get(obj.visualization_key, {})
        return {
            "key": obj.visualization_key,
            "name": spec.get("name", "Interactive Lab"),
            "engine": spec.get("engine", "3d"),
            "accent": spec.get("accent", "#8b7cf6"),
            "params": obj.visualization_params,
            "caption": obj.visualization_caption,
        }

    @extend_schema_field(LessonQuizSerializer)
    def get_quiz(self, obj):
        quiz = getattr(obj, "quiz", None)
        if quiz is None:
            return None
        questions = quiz.questions.all()
        attempts = self._attempts(obj)
        best = max((attempt.percent for attempt in attempts), default=None)
        return {
            "id": quiz.id,
            "questions": PublicQuestionSerializer(questions, many=True).data,
            "attempt_count": len(attempts),
            "best_score": best,
            "last_score": attempts[0].percent if attempts else None,
        }

    @extend_schema_field(TutorMessageSerializer(many=True))
    def get_messages(self, obj):
        messages = getattr(obj, "message_list", None)
        if messages is None:
            messages = obj.messages.all()
        return TutorMessageSerializer(messages, many=True).data


class GenerateLessonSerializer(serializers.Serializer):
    topic = serializers.CharField(max_length=160, min_length=2)
    subject_slug = serializers.SlugField(required=False, allow_blank=True, max_length=90)
    difficulty = serializers.ChoiceField(choices=Lesson.Difficulty.choices)
    force = serializers.BooleanField(default=False)


class AskTutorSerializer(serializers.Serializer):
    question = serializers.CharField(min_length=2, max_length=600)


class QuizSubmitSerializer(serializers.Serializer):
    answers = serializers.ListField(
        child=serializers.IntegerField(min_value=0, max_value=3),
        min_length=2,
        max_length=5,
    )


class QuizAttemptSerializer(serializers.ModelSerializer):
    percent = serializers.IntegerField(read_only=True)

    class Meta:
        model = QuizAttempt
        fields = ["id", "score", "total", "percent", "created_at"]


class SavedLessonSerializer(serializers.ModelSerializer):
    lesson = LessonListSerializer(read_only=True)

    class Meta:
        model = SavedLesson
        fields = ["id", "lesson", "created_at"]
