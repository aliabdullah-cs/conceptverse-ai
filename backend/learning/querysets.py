from django.db import models
from django.db.models import Q


class LessonQuerySet(models.QuerySet):
    def for_user(self, user):
        return self.filter(user=user)

    def with_quiz(self):
        return self.select_related("quiz", "subject", "topic").prefetch_related(
            "quiz__questions", "quiz__attempts"
        )

    def search(self, query):
        return self.filter(
            Q(title__icontains=query)
            | Q(summary__icontains=query)
            | Q(subject_name__icontains=query)
        )
