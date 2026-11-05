from __future__ import annotations

from datetime import timedelta

from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Count
from django.utils import timezone
from django.utils.text import slugify

from catalog.models import Subject, Topic
from catalog.visualizations import match_topic_key

from .ai.content import curated_lesson
from .ai.service import (
    answer_lesson_question,
    generate_lesson_content,
    starter_message,
)
from .models import (
    Lesson,
    Question,
    Quiz,
    QuizAttempt,
    SavedLesson,
    TutorMessage,
)

VALID_DIFFICULTIES = {choice[0] for choice in Lesson.Difficulty.choices}


def resolve_topic(topic_title: str, subject_slug: str | None):
    title = (topic_title or "").strip()
    queryset = Topic.objects.select_related("subject", "visualization")
    topic = queryset.filter(title__iexact=title).first()
    if topic is None:
        topic = queryset.filter(slug__iexact=slugify(title)).first()
    if topic is None and subject_slug:
        subject = Subject.objects.filter(slug=subject_slug).first()
        if subject:
            topic = queryset.filter(
                subject=subject, title__iexact=title
            ).first()
    return topic


@transaction.atomic
def generate_lesson_for_user(
    *,
    user,
    topic_title: str,
    subject_slug: str | None,
    difficulty: str,
    force: bool = False,
):
    title = (topic_title or "").strip()
    if not title:
        raise ValidationError({"topic": "Enter a topic to generate a lesson."})
    if difficulty not in VALID_DIFFICULTIES:
        raise ValidationError({"difficulty": "Choose a valid difficulty."})

    topic = resolve_topic(title, subject_slug)
    subject = topic.subject if topic else None
    if subject is None and subject_slug:
        subject = Subject.objects.filter(slug=subject_slug).first()
    if subject is None:
        subject = Subject.objects.first()
    if subject is None:
        raise ValidationError(
            {"subject": "No subjects are available. Run seed_catalog first."}
        )

    if topic and not force:
        existing = (
            Lesson.objects.filter(user=user, topic=topic, difficulty=difficulty)
            .select_related("subject", "topic")
            .first()
        )
        if existing:
            return existing, False

    description = topic.description if topic else ""
    content, provider_label, model_name = generate_lesson_content(
        topic_title=topic.title if topic else title,
        subject_name=subject.name,
        subject_slug=subject.slug,
        difficulty=difficulty,
        description=description,
        topic_key=match_topic_key(topic.title) if topic else None,
    )

    lesson = Lesson.objects.create(
        user=user,
        topic=topic,
        subject=subject,
        title=topic.title if topic else title[:140],
        subject_name=subject.name,
        difficulty=difficulty,
        summary=content.summary,
        sections=[section.model_dump() for section in content.sections],
        objectives=content.objectives,
        prerequisites=content.prerequisites,
        visualization_key=content.visualization.key,
        visualization_params=content.visualization.params,
        visualization_caption=content.visualization.caption,
        related_topics=content.related_topics,
        provider=provider_label,
        model_name=model_name,
        estimated_minutes=topic.estimated_minutes if topic else 10,
    )

    quiz = Quiz.objects.create(lesson=lesson)
    Question.objects.bulk_create(
        [
            Question(
                quiz=quiz,
                order=index,
                prompt=item.prompt,
                options=item.options,
                answer_index=item.answer_index,
                explanation=item.explanation,
            )
            for index, item in enumerate(content.quiz)
        ]
    )
    TutorMessage.objects.create(
        lesson=lesson,
        user=user,
        role=TutorMessage.Role.ASSISTANT,
        content=starter_message(lesson),
    )
    return lesson, True


def save_toggle(user, lesson: Lesson) -> tuple[bool, SavedLesson | None]:
    saved = SavedLesson.objects.filter(user=user, lesson=lesson).first()
    if saved:
        saved.delete()
        return False, None
    saved = SavedLesson.objects.create(user=user, lesson=lesson)
    return True, saved


def submit_quiz_attempt(quiz: Quiz, user, answers: list[int]):
    questions = list(quiz.questions.all())
    if len(answers) != len(questions):
        raise ValidationError(
            {
                "answers": (
                    f"Expected {len(questions)} answers, received {len(answers)}."
                )
            }
        )
    results = []
    score = 0
    for index, question in enumerate(questions):
        chosen = answers[index]
        if not isinstance(chosen, int) or not 0 <= chosen <= 3:
            raise ValidationError(
                {"answers": f"Answer {index + 1} must be an option index from 0 to 3."}
            )
        correct = chosen == question.answer_index
        score += int(correct)
        results.append(
            {
                "question_id": question.id,
                "chosen_index": chosen,
                "correct_index": question.answer_index,
                "is_correct": correct,
                "explanation": question.explanation,
            }
        )
    attempt = QuizAttempt.objects.create(
        quiz=quiz,
        user=user,
        score=score,
        total=len(questions),
        answers=answers,
    )
    return attempt, results


def ask_tutor(user, lesson: Lesson, question: str):
    history = [
        {"role": message.role, "content": message.content}
        for message in lesson.messages.all()
    ]
    user_message = TutorMessage.objects.create(
        lesson=lesson,
        user=user,
        role=TutorMessage.Role.USER,
        content=question,
    )
    answer, provider = answer_lesson_question(lesson, question, history)
    assistant_message = TutorMessage.objects.create(
        lesson=lesson,
        user=user,
        role=TutorMessage.Role.ASSISTANT,
        content=answer,
    )
    return user_message, assistant_message, provider


def _streak_days(dates: set) -> int:
    if not dates:
        return 0
    today = timezone.localdate()
    cursor = today
    if cursor not in dates:
        cursor = today - timedelta(days=1)
    streak = 0
    while cursor in dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


def progress_summary(user):
    lessons = Lesson.objects.filter(user=user)
    attempts = QuizAttempt.objects.filter(user=user).select_related(
        "quiz__lesson", "quiz__lesson__subject"
    )
    saved_count = SavedLesson.objects.filter(user=user).count()

    attempts_list = list(attempts)
    quizzes_taken = len(attempts_list)
    average_score = (
        round(
            sum(attempt.score for attempt in attempts_list)
            / max(1, sum(attempt.total for attempt in attempts_list))
            * 100
        )
        if attempts_list
        else 0
    )
    best_score = max(
        (attempt.percent for attempt in attempts_list), default=0
    )

    subject_rows = (
        lessons.values("subject_name")
        .annotate(lesson_count=Count("id"))
        .order_by("-lesson_count")
    )
    subjects = []
    for row in subject_rows:
        subject_attempts = [
            attempt
            for attempt in attempts_list
            if attempt.quiz.lesson.subject_name == row["subject_name"]
        ]
        avg = (
            round(
                sum(attempt.score for attempt in subject_attempts)
                / max(1, sum(attempt.total for attempt in subject_attempts))
                * 100
            )
            if subject_attempts
            else 0
        )
        subject = (
            Subject.objects.filter(name=row["subject_name"]).first()
        )
        subjects.append(
            {
                "name": row["subject_name"],
                "slug": subject.slug if subject else "",
                "accent": subject.accent if subject else "#8b7cf6",
                "lessons": row["lesson_count"],
                "average_score": avg,
            }
        )

    activity_dates = set(
        value.date() for value in lessons.values_list("created_at", flat=True)
    )
    activity_dates.update(
        attempt.created_at.date() for attempt in attempts_list
    )

    today = timezone.localdate()
    weekly = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        count = lessons.filter(created_at__date=day).count() + sum(
            1 for attempt in attempts_list if attempt.created_at.date() == day
        )
        weekly.append(
            {
                "date": day.isoformat(),
                "label": day.strftime("%a"),
                "count": count,
            }
        )

    recent = [
        {
            "lesson_id": attempt.quiz.lesson_id,
            "title": attempt.quiz.lesson.title,
            "subject": attempt.quiz.lesson.subject_name,
            "score": attempt.percent,
            "created_at": attempt.created_at,
        }
        for attempt in attempts_list[:5]
    ]
    if not recent:
        recent = [
            {
                "lesson_id": lesson.id,
                "title": lesson.title,
                "subject": lesson.subject_name,
                "score": None,
                "created_at": lesson.created_at,
            }
            for lesson in lessons.select_related("subject")[:5]
        ]

    return {
        "lessons": lessons.count(),
        "saved": saved_count,
        "quizzes_taken": quizzes_taken,
        "average_score": average_score,
        "best_score": best_score,
        "streak_days": _streak_days(activity_dates),
        "topics_explored": lessons.exclude(topic=None).values("topic").distinct().count(),
        "weekly_activity": weekly,
        "subjects": subjects,
        "recent": recent,
    }
