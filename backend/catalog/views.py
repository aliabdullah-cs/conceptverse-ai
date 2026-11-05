from django.db.models import Count, Q
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Subject, Topic, VisualizationTemplate
from .serializers import (
    SubjectSerializer,
    TopicSerializer,
    VisualizationTemplateSerializer,
)


class SubjectListView(generics.ListAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = SubjectSerializer
    pagination_class = None

    def get_queryset(self):
        return Subject.objects.annotate(topic_count=Count("topics")).order_by(
            "order", "name"
        )


class TopicListView(generics.ListAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = TopicSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = Topic.objects.select_related("subject", "visualization")
        subject = self.request.query_params.get("subject")
        difficulty = self.request.query_params.get("difficulty")
        search = self.request.query_params.get("search")
        featured = self.request.query_params.get("featured")

        if subject:
            queryset = queryset.filter(subject__slug=subject)
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
        if featured and featured.lower() in {"1", "true", "yes"}:
            queryset = queryset.filter(is_featured=True)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(subject__name__icontains=search)
            )
        return queryset


class VisualizationListView(generics.ListAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = VisualizationTemplateSerializer
    pagination_class = None
    queryset = VisualizationTemplate.objects.filter(is_active=True)
