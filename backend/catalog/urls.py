from django.urls import path

from .views import SubjectListView, TopicListView, VisualizationListView

urlpatterns = [
    path("subjects/", SubjectListView.as_view(), name="catalog-subjects"),
    path("topics/", TopicListView.as_view(), name="catalog-topics"),
    path(
        "visualizations/",
        VisualizationListView.as_view(),
        name="catalog-visualizations",
    ),
]
