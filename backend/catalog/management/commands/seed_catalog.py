from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Subject, Topic, VisualizationTemplate
from catalog.seeds import SUBJECTS, TOPICS
from catalog.visualizations import VISUALIZATIONS, defaults_for, sanitize_visualization


class Command(BaseCommand):
    help = "Seed the curated subjects, topics, and approved visualization templates."

    @transaction.atomic
    def handle(self, *args, **options):
        templates = {}
        for key, spec in VISUALIZATIONS.items():
            template, _ = VisualizationTemplate.objects.update_or_create(
                key=key,
                defaults={
                    "name": spec["name"],
                    "description": spec["description"],
                    "engine": spec["engine"],
                    "accent": spec["accent"],
                    "param_schema": spec["params"],
                    "defaults": defaults_for(key),
                    "is_active": True,
                },
            )
            templates[key] = template

        subjects = {}
        for data in SUBJECTS:
            subject, _ = Subject.objects.update_or_create(
                slug=data["slug"], defaults=data
            )
            subjects[data["slug"]] = subject

        for data in TOPICS:
            subject = subjects[data["subject"]]
            params = {**defaults_for(data["visualization"]), **data.get("params", {})}
            key, params = sanitize_visualization(data["visualization"], params)
            Topic.objects.update_or_create(
                subject=subject,
                slug=data["slug"],
                defaults={
                    "title": data["title"],
                    "description": data["description"],
                    "difficulty": data["difficulty"],
                    "visualization": templates.get(key),
                    "default_params": params,
                    "tags": data.get("tags", []),
                    "is_featured": data.get("featured", False),
                    "estimated_minutes": data.get("minutes", 10),
                    "order": data.get("order", 0),
                },
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(subjects)} subjects, {len(TOPICS)} topics, "
                f"and {len(templates)} visualization templates."
            )
        )
