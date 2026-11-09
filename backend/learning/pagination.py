from rest_framework.pagination import PageNumberPagination


class LessonPagination(PageNumberPagination):
    """Bounded pagination for a learner's lesson library."""

    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 50
