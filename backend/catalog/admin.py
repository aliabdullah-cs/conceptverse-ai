from django.contrib import admin

from .models import Subject, Topic, VisualizationTemplate


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "accent", "order"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(VisualizationTemplate)
class VisualizationTemplateAdmin(admin.ModelAdmin):
    list_display = ["name", "key", "engine", "is_active", "updated_at"]
    list_filter = ["engine", "is_active"]
    search_fields = ["name", "key"]


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "subject",
        "difficulty",
        "visualization",
        "is_featured",
    ]
    list_filter = ["subject", "difficulty", "is_featured"]
    search_fields = ["title", "description"]
    prepopulated_fields = {"slug": ("title",)}
