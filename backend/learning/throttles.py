from rest_framework.throttling import UserRateThrottle


class AiThrottle(UserRateThrottle):
    scope = "ai"
