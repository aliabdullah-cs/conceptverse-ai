"""Structured lesson contract for AI providers and the curated fallback."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field, model_validator


class LessonSection(BaseModel):
    model_config = ConfigDict(extra="ignore")

    heading: str = Field(min_length=3, max_length=120)
    body: str = Field(min_length=30, max_length=6000)
    key_points: list[str] = Field(default_factory=list)


class QuizQuestion(BaseModel):
    model_config = ConfigDict(extra="ignore")

    prompt: str = Field(min_length=10, max_length=500)
    options: list[str] = Field(min_length=4, max_length=4)
    answer_index: int = Field(ge=0, le=3)
    explanation: str = Field(min_length=10, max_length=1000)

    @model_validator(mode="after")
    def validate_options(self):
        cleaned = [option.strip() for option in self.options]
        if any(not option for option in cleaned):
            raise ValueError("Quiz options cannot be empty.")
        if len(set(cleaned)) != 4:
            raise ValueError("Quiz options must be distinct.")
        self.options = cleaned
        return self


class VisualizationSpec(BaseModel):
    model_config = ConfigDict(extra="ignore")

    key: str = Field(min_length=2, max_length=60)
    params: dict = Field(default_factory=dict)
    caption: str = Field(default="", max_length=240)


class GeneratedLesson(BaseModel):
    model_config = ConfigDict(extra="ignore")

    summary: str = Field(min_length=30, max_length=1200)
    sections: list[LessonSection] = Field(min_length=2, max_length=6)
    objectives: list[str] = Field(min_length=2, max_length=6)
    prerequisites: list[str] = Field(default_factory=list, max_length=5)
    visualization: VisualizationSpec
    quiz: list[QuizQuestion] = Field(min_length=2, max_length=5)
    related_topics: list[str] = Field(default_factory=list, max_length=6)

    @model_validator(mode="after")
    def trim_related(self):
        self.related_topics = [topic.strip() for topic in self.related_topics if topic.strip()]
        return self
