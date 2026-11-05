from __future__ import annotations

import json
import logging
import re

import httpx
from django.conf import settings

from .schemas import GeneratedLesson

logger = logging.getLogger("conceptverse")

SYSTEM_PROMPT = """You are ConceptVerse, a rigorous and encouraging educational tutor.
Return only valid JSON that matches the requested schema. Never include markdown fences.

Rules:
- Teach accurate, level-appropriate content. Prefer concrete examples and mental models.
- The visualization.key MUST be one of the approved keys listed by the user.
- Never invent new visualization keys. Never output code or scripts.
- Quiz questions must have exactly four distinct options and exactly one correct answer.
- Keep the lesson focused: 3-5 sections, 3-5 quiz questions.
"""


class AIProviderError(RuntimeError):
    """Raised when an external provider cannot produce usable content."""


def extract_json(text: str) -> dict:
    if not isinstance(text, str) or not text.strip():
        raise AIProviderError("The model returned an empty response.")
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise AIProviderError("The model response did not contain a JSON object.")
    try:
        return json.loads(cleaned[start : end + 1])
    except json.JSONDecodeError as exc:
        raise AIProviderError(f"Invalid JSON from model: {exc}") from exc


class OpenAIProvider:
    """OpenAI-compatible chat-completions provider."""

    name = "openai"

    def __init__(self):
        self.api_key = settings.AI_API_KEY
        self.base_url = settings.AI_BASE_URL.rstrip("/")
        self.model = settings.AI_MODEL
        self.timeout = settings.AI_TIMEOUT
        self.max_tokens = settings.AI_MAX_TOKENS
        if not self.api_key:
            raise AIProviderError("AI_API_KEY is not configured.")

    def _post(self, payload: dict) -> str:
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        url = f"{self.base_url}/chat/completions"
        with httpx.Client(timeout=self.timeout) as client:
            response = client.post(url, headers=headers, json=payload)
            if response.status_code == 400 and "response_format" in payload:
                # Some OpenAI-compatible servers do not support JSON mode.
                payload = {k: v for k, v in payload.items() if k != "response_format"}
                response = client.post(url, headers=headers, json=payload)
            response.raise_for_status()
            data = response.json()
        try:
            return data["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise AIProviderError("Unexpected response shape from the model.") from exc

    def generate_lesson(
        self,
        *,
        topic: str,
        subject: str,
        difficulty: str,
        description: str,
        visualization_options: list[dict],
    ) -> dict:
        schema_hint = {
            "summary": "string, 2-4 sentences",
            "objectives": ["3-5 strings"],
            "prerequisites": ["0-4 strings"],
            "sections": [
                {
                    "heading": "string",
                    "body": "2-4 paragraphs, accurate and level-appropriate",
                    "key_points": ["2-4 short strings"],
                }
            ],
            "visualization": {
                "key": "one approved key",
                "params": "object using only approved parameter names",
                "caption": "one sentence",
            },
            "quiz": [
                {
                    "prompt": "string",
                    "options": ["exactly four distinct strings"],
                    "answer_index": "0-3",
                    "explanation": "why the answer is correct",
                }
            ],
            "related_topics": ["0-5 strings"],
        }
        options_text = json.dumps(visualization_options, ensure_ascii=False)
        user_prompt = (
            f"Create a {difficulty} lesson about {topic!r} in {subject}.\n"
            f"Catalog description: {description or 'No description supplied.'}\n\n"
            f"Approved visualizations and parameter schemas:\n{options_text}\n\n"
            f"Return JSON with exactly this shape:\n{json.dumps(schema_hint)}"
        )
        content = self._post(
            {
                "model": self.model,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": 0.4,
                "max_tokens": self.max_tokens,
                "response_format": {"type": "json_object"},
            }
        )
        return extract_json(content)

    def answer_question(self, *, lesson, question: str, history: list[dict]) -> str:
        sections = "\n\n".join(
            f"## {section.get('heading', '')}\n{section.get('body', '')}"
            for section in lesson.sections
        )
        messages = [
            {
                "role": "system",
                "content": (
                    "You are ConceptVerse's tutor. Answer using the lesson below. If the "
                    "question goes beyond the lesson, say so and connect it to the closest "
                    "idea. Be concise (2-4 short paragraphs), use plain language, and end "
                    "with one check-your-understanding question. Never invent facts.\n\n"
                    f"LESSON: {lesson.title}\nSUMMARY: {lesson.summary}\n\n{sections}"
                ),
            }
        ]
        for message in history[-6:]:
            messages.append({"role": message["role"], "content": message["content"]})
        messages.append({"role": "user", "content": question})
        content = self._post(
            {
                "model": self.model,
                "messages": messages,
                "temperature": 0.5,
                "max_tokens": 700,
            }
        )
        return content.strip()


def get_provider():
    provider_name = settings.AI_PROVIDER
    if provider_name in {"openai", "compatible", "custom"}:
        if not settings.AI_API_KEY:
            logger.warning("AI provider requested but AI_API_KEY is empty; using curated content.")
            return None
        return OpenAIProvider()
    return None


def validate_lesson_payload(payload: dict) -> GeneratedLesson:
    if not isinstance(payload, dict):
        raise AIProviderError("The lesson payload is not an object.")
    try:
        return GeneratedLesson.model_validate(payload)
    except Exception as exc:  # pydantic ValidationError, kept provider-agnostic
        raise AIProviderError(f"Lesson schema validation failed: {exc}") from exc
