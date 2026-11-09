from django.conf import settings
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    AuthResponseSerializer,
    DemoCredentialsSerializer,
    LoginSerializer,
    LogoutSerializer,
    ProfileSerializer,
    RegisterSerializer,
    UserSerializer,
    auth_payload,
    is_demo_enabled,
)


class LoginThrottle(AnonRateThrottle):
    scope = "login"


class RegisterThrottle(AnonRateThrottle):
    scope = "register"


@extend_schema(
    request=RegisterSerializer,
    responses={201: AuthResponseSerializer},
    description="Create an account and return JWT access/refresh tokens.",
)
class RegisterView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [RegisterThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(auth_payload(user), status=status.HTTP_201_CREATED)


@extend_schema(
    request=LoginSerializer,
    responses={200: AuthResponseSerializer},
    description="Authenticate with email and password.",
)
class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [LoginThrottle]

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        return Response(auth_payload(user), status=status.HTTP_200_OK)


@extend_schema(
    request=LogoutSerializer,
    responses={204: None},
    description="Blacklist the supplied refresh token.",
)
class LogoutView(APIView):
    """Blacklist the caller's refresh token so logout is effective server-side."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = RefreshToken(serializer.validated_data["refresh"])
        except TokenError as exc:
            raise ValidationError(
                {"refresh": "This refresh token is invalid or already revoked."}
            ) from exc

        if str(token["user_id"]) != str(request.user.pk):
            raise ValidationError(
                {"refresh": "This refresh token does not belong to this account."}
            )

        token.blacklist()
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema(
    methods=["GET"],
    responses={200: UserSerializer},
    description="Read the current profile.",
)
@extend_schema(
    methods=["PATCH"],
    request=ProfileSerializer,
    responses={200: UserSerializer},
    description="Update the current profile.",
)
class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = ProfileSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)


@extend_schema(
    responses={200: DemoCredentialsSerializer},
    description="Return demo credentials only when the demo account is enabled.",
)
class DemoCredentialsView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        enabled = is_demo_enabled()
        return Response(
            {
                "enabled": enabled,
                "email": getattr(settings, "DEMO_ACCOUNT_EMAIL", "") if enabled else "",
                "password": getattr(settings, "DEMO_ACCOUNT_PASSWORD", "")
                if enabled
                else "",
            }
        )
