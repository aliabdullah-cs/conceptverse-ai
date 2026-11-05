from rest_framework import serializers

from .models import Subject, Topic, VisualizationTemplate


class VisualizationBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisualizationTemplate
        fields = ["key", "name", "engine", "accent"]


class SubjectSerializer(serializers.ModelSerializer):
    topic_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Subject
        fields = [
            "id",
            "name",
            "slug",
            "tagline",
            "description",
            "icon",
            "accent",
            "topic_count",
        ]


class SubjectBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ["id", "name", "slug", "icon", "accent"]


class TopicSerializer(serializers.ModelSerializer):
    subject = SubjectBriefSerializer(read_only=True)
    visualization = VisualizationBriefSerializer(read_only=True)

    class Meta:
        model = Topic
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "difficulty",
            "subject",
            "visualization",
            "default_params",
            "tags",
            "is_featured",
            "estimated_minutes",
        ]


class VisualizationTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisualizationTemplate
        fields = [
            "key",
            "name",
            "description",
            "engine",
            "accent",
            "defaults",
        ]
