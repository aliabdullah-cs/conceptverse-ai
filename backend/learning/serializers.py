from rest_framework import serializers

from catalog.visualizations import VISUALIZATIONS

from .models import (
    Lesson,
    Question,
    Quiz,
    QuizAttempt,
    SavedLesson,
    TutorMessage,
)


class PublicQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ["id", "prompt", "options"]


class TutorMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = TutorMessage
        fields = ["id", "role", "content", "created_at"]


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

    def get_subject_slug(self, obj):
        return obj.subject.slug if obj.subject else ""

    def get_subject_accent(self, obj):
        return obj.subject.accent if obj.subject else "#8b7cf6"

    def get_saved(self, obj):
        prefetched = getattr(obj, "user_saves", None)
        if prefetched is not None:
            return bool(prefetched)
        request = self.context.get("request")
        return SavedLesson.objects.filter(user=request.user, lesson=obj).exists()

    def get_best_score(self, obj):
        attempts = self._attempts(obj)
        if not attempts:
            return None
        return max(attempt.percent for attempt in attempts)

    def get_quiz_id(self, obj):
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
