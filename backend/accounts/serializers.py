from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.validators import RegexValidator
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User

hex_color = RegexValidator(
    regex=r"^#[0-9a-fA-F]{6}$",
    message="Use a six-digit hex colour such as #8b7cf6.",
)


def tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


class UserSerializer(serializers.ModelSerializer):
    initials = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "display_name",
            "initials",
            "role",
            "avatar_color",
            "preferred_difficulty",
            "date_joined",
        ]
        read_only_fields = ["id", "email", "initials", "date_joined"]


class RegisterSerializer(serializers.Serializer):
    display_name = serializers.CharField(max_length=80)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    def validate_email(self, value):
        value = value.lower().strip()
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "The two passwords do not match."}
            )
        candidate = User(
            email=attrs["email"],
            display_name=attrs["display_name"],
        )
        validate_password(attrs["password"], user=candidate)
        return attrs

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            display_name=validated_data["display_name"],
        )


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(write_only=True)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        from django.contrib.auth import authenticate

        user = authenticate(
            request=self.context.get("request"),
            email=attrs["email"].lower().strip(),
            password=attrs["password"],
        )
        if user is None:
            raise serializers.ValidationError(
                {"detail": "That email and password combination is not valid."}
            )
        if not user.is_active:
            raise serializers.ValidationError({"detail": "This account is disabled."})
        attrs["user"] = user
        return attrs


class ProfileSerializer(serializers.ModelSerializer):
    avatar_color = serializers.CharField(validators=[hex_color])

    class Meta:
        model = User
        fields = ["display_name", "role", "avatar_color", "preferred_difficulty"]

    def validate_display_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Use at least two characters.")
        return value


class AuthResponseSerializer(serializers.Serializer):
    user = UserSerializer()
    access = serializers.CharField()
    refresh = serializers.CharField()


class DemoCredentialsSerializer(serializers.Serializer):
    enabled = serializers.BooleanField()
    email = serializers.CharField(allow_blank=True)
    password = serializers.CharField(allow_blank=True)


def auth_payload(user):
    return {
        "user": UserSerializer(user).data,
        "tokens": tokens_for_user(user),
    }


def is_demo_enabled():
    return bool(getattr(settings, "DEMO_ACCOUNT_ENABLED", True))
