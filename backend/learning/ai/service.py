from __future__ import annotations

import logging
import re

from django.conf import settings

from catalog.visualizations import (
    VISUALIZATIONS,
    defaults_for,
    fallback_for_topic,
    sanitize_visualization,
    visualization_catalog,
)

from .content import curated_lesson, generic_lesson
from .providers import (
    AIProviderError,
    get_provider,
    validate_lesson_payload,
)
from .schemas import GeneratedLesson

logger = logging.getLogger("conceptverse")


def _allowed_visualizations() -> list[dict]:
    return [
        {
            "key": item["key"],
            "name": item["name"],
            "description": item["description"],
            "params": VISUALIZATIONS[item["key"]]["params"],
        }
        for item in visualization_catalog()
    ]


def generate_lesson_content(
    *,
    topic_title: str,
    subject_name: str,
    subject_slug: str,
    difficulty: str,
    description: str = "",
    topic_key: str | None = None,
) -> tuple[GeneratedLesson, str, str]:
    """Generate a validated lesson and return (lesson, provider, model_name)."""

    provider = get_provider()
    provider_label = "mock"
    model_name = ""
    payload: dict | None = None

    if provider is not None:
        try:
            payload = provider.generate_lesson(
                topic=topic_title,
                subject=subject_name,
                difficulty=difficulty,
                description=description,
                visualization_options=_allowed_visualizations(),
            )
            provider_label = "openai"
            model_name = settings.AI_MODEL
        except Exception as exc:  # network, auth, malformed output
            logger.warning("AI generation failed, using curated fallback: %s", exc)
            payload = None
            provider_label = "fallback"

    if payload is None:
        curated = curated_lesson(topic_title, subject_slug, topic_key)
        payload = curated or generic_lesson(
            topic_title, subject_name, subject_slug, difficulty, description
        )

    try:
        lesson = validate_lesson_payload(payload)
    except AIProviderError as exc:
        logger.warning("Provider payload was invalid; using curated content: %s", exc)
        fallback = curated_lesson(topic_title, subject_slug, topic_key) or generic_lesson(
            topic_title, subject_name, subject_slug, difficulty, description
        )
        lesson = validate_lesson_payload(fallback)
        provider_label = "fallback" if provider is not None else "mock"
        model_name = ""

    raw_key = lesson.visualization.key
    if raw_key not in VISUALIZATIONS:
        raw_key = fallback_for_topic(subject_slug, topic_title)[0]
    viz_key, params = sanitize_visualization(
        raw_key, lesson.visualization.params
    )
    caption = lesson.visualization.caption or (
        "Use the controls to test one variable at a time."
    )
    lesson = lesson.model_copy(
        update={
            "visualization": lesson.visualization.model_copy(
                update={"key": viz_key, "params": params, "caption": caption}
            )
        }
    )
    return lesson, provider_label, model_name


def _tokens(text: str) -> set[str]:
    stop = {
        "the", "a", "an", "is", "are", "of", "to", "and", "in", "it", "this",
        "that", "for", "with", "how", "what", "why", "does", "do", "can", "you",
        "me", "my", "i", "on", "at", "as", "be", "from", "about", "explain",
    }
    return {
        word
        for word in re.findall(r"[a-z0-9]+", text.lower())
        if len(word) > 2 and word not in stop
    }


def mock_tutor_answer(lesson, question: str) -> str:
    """A deterministic, context-grounded tutor used when no AI key is configured."""

    question_lower = question.lower().strip()
    if len(question_lower) < 2:
        return "Ask me anything about this lesson — a definition, an example, or a step you want to revisit."

    if any(phrase in question_lower for phrase in ("hello", "hi ", "hey", "who are you")):
        return (
            f"I'm your ConceptVerse tutor for **{lesson.title}**. I can explain a section, "
            "walk through an example, or help you connect this topic to something you "
            "already know. What would you like to unpack?"
        )

    if any(phrase in question_lower for phrase in ("simplify", "simple", "eli5", "plain english")):
        key_points = []
        for section in lesson.sections:
            key_points.extend(section.get("key_points", [])[:1])
        points = "\n".join(f"- {point}" for point in key_points[:3])
        return (
            f"In plain language: {lesson.summary}\n\n{points}\n\n"
            "Which of those points would you like me to expand?"
        )

    if any(phrase in question_lower for phrase in ("example", "real world", "application", "use")):
        for section in lesson.sections:
            body = section.get("body", "")
            if any(word in body.lower() for word in ("apply", "use", "example", "application")):
                return (
                    f"A useful example lives in **{section['heading']}**.\n\n{body}\n\n"
                    "Try to invent a second example of your own and tell me whether it fits."
                )

    if any(phrase in question_lower for phrase in ("quiz", "test me", "practice", "question")):
        return (
            "Head to the **Practice** tab for this lesson. Attempt the quiz without looking "
            "back, then read each explanation — including the ones you get right. If you "
            "want, tell me which question confused you and we can break it down."
        )

    question_tokens = _tokens(question)
    scored = []
    for index, section in enumerate(lesson.sections):
        haystack = " ".join(
            [
                section.get("heading", ""),
                section.get("body", ""),
                " ".join(section.get("key_points", [])),
            ]
        )
        overlap = len(question_tokens & _tokens(haystack))
        scored.append((overlap, index, section))
    scored.sort(key=lambda item: (-item[0], item[1]))
    best_overlap, _, section = scored[0]

    if best_overlap == 0:
        return (
            f"Here's the big picture: {lesson.summary}\n\n"
            f"The lesson is organized around {len(lesson.sections)} ideas. Which one should "
            "we zoom in on: "
            + ", ".join(f"**{part['heading']}**" for part in lesson.sections)
            + "?"
        )

    key_point = (section.get("key_points") or [""])[0]
    answer = (
        f"The part of the lesson that answers this is **{section['heading']}**.\n\n"
        f"{section['body']}"
    )
    if key_point:
        answer += f"\n\n**Key takeaway:** {key_point}"
    answer += "\n\nCan you restate that idea in your own words? I'll check it."
    return answer


def answer_lesson_question(lesson, question: str, history: list[dict]) -> tuple[str, str]:
    provider = get_provider()
    if provider is not None:
        try:
            answer = provider.answer_question(
                lesson=lesson, question=question, history=history
            )
            if answer:
                return answer, "openai"
        except Exception as exc:
            logger.warning("AI tutor failed; using grounded fallback: %s", exc)
    return mock_tutor_answer(lesson, question), "mock"


def starter_message(lesson) -> str:
    return (
        f"Welcome to **{lesson.title}**. I'm your tutor for this lesson. "
        "Ask me about any section, request a simpler explanation, or ask for a real-world "
        "example. When you're ready, try the practice quiz."
    )


def visualization_defaults(key: str) -> dict:
    return defaults_for(key)
