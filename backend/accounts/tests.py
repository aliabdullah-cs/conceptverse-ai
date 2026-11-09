from rest_framework.test import APIClient, APITestCase

from .models import User

REGISTER_PAYLOAD = {
    "display_name": "Nadia Rahman",
    "email": "nadia@example.com",
    "password": "StrongPass123!",
    "password_confirm": "StrongPass123!",
}


class RegistrationTests(APITestCase):
    url = "/api/auth/register/"

    def test_register_returns_user_and_tokens(self):
        response = self.client.post(self.url, REGISTER_PAYLOAD, format="json")

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["user"]["email"], "nadia@example.com")
        self.assertEqual(body["user"]["display_name"], "Nadia Rahman")
        self.assertIn("access", body["tokens"])
        self.assertIn("refresh", body["tokens"])
        self.assertNotIn("password", body["user"])

        user = User.objects.get(email="nadia@example.com")
        self.assertTrue(user.check_password("StrongPass123!"))
        self.assertNotEqual(user.password, "StrongPass123!")

    def test_email_is_normalised_to_lowercase(self):
        payload = {**REGISTER_PAYLOAD, "email": "  NADIA@Example.COM "}
        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, 201)
        self.assertTrue(User.objects.filter(email="nadia@example.com").exists())

    def test_duplicate_email_is_rejected(self):
        User.objects.create_user(
            email="nadia@example.com",
            password="StrongPass123!",
            display_name="Existing",
        )
        response = self.client.post(self.url, REGISTER_PAYLOAD, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.json())

    def test_password_mismatch_is_rejected(self):
        payload = {**REGISTER_PAYLOAD, "password_confirm": "DifferentPass123!"}
        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.json())

    def test_weak_password_is_rejected(self):
        payload = {**REGISTER_PAYLOAD, "password": "123", "password_confirm": "123"}
        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, 400)


class LoginAndProfileTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="learner@example.com",
            password="StrongPass123!",
            display_name="Learner One",
            role=User.Role.STUDENT,
        )

    def login(self):
        response = self.client.post(
            "/api/auth/login/",
            {"email": "learner@example.com", "password": "StrongPass123!"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        return response.json()["tokens"]["access"]

    def test_login_rejects_wrong_password(self):
        response = self.client.post(
            "/api/auth/login/",
            {"email": "learner@example.com", "password": "wrong-password"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.json())

    def test_login_is_case_insensitive_on_email(self):
        response = self.client.post(
            "/api/auth/login/",
            {"email": "LEARNER@EXAMPLE.COM", "password": "StrongPass123!"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)

    def test_me_requires_authentication(self):
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 401)

    def test_me_returns_current_user(self):
        access = self.login()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["email"], "learner@example.com")
        self.assertEqual(response.json()["initials"], "LO")

    def test_profile_patch_updates_allowed_fields(self):
        access = self.login()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        response = self.client.patch(
            "/api/auth/me/",
            {
                "display_name": "Updated Name",
                "preferred_difficulty": "advanced",
                "avatar_color": "#22d3ee",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.display_name, "Updated Name")
        self.assertEqual(self.user.preferred_difficulty, "advanced")
        self.assertEqual(self.user.avatar_color, "#22d3ee")

    def test_profile_patch_rejects_invalid_colour(self):
        access = self.login()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        response = self.client.patch(
            "/api/auth/me/", {"avatar_color": "purple"}, format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_email_cannot_be_changed_through_profile(self):
        access = self.login()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        self.client.patch(
            "/api/auth/me/", {"email": "attacker@example.com"}, format="json"
        )
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "learner@example.com")


class DemoCredentialsTests(APITestCase):
    def test_demo_endpoint_is_public(self):
        response = self.client.get("/api/auth/demo/")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["enabled"])

    def test_demo_credentials_are_not_exposed_when_disabled(self):
        with self.settings(DEMO_ACCOUNT_ENABLED=False):
            response = self.client.get("/api/auth/demo/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"enabled": False, "email": "", "password": ""},
        )


class LogoutTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="logout@example.com",
            password="StrongPass123!",
            display_name="Logout User",
        )
        response = self.client.post(
            "/api/auth/login/",
            {"email": "logout@example.com", "password": "StrongPass123!"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.tokens = response.json()["tokens"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.tokens['access']}")

    def test_logout_blacklists_the_refresh_token(self):
        response = self.client.post(
            "/api/auth/logout/",
            {"refresh": self.tokens["refresh"]},
            format="json",
        )
        self.assertEqual(response.status_code, 204)

        refresh = APIClient().post(
            "/api/auth/refresh/",
            {"refresh": self.tokens["refresh"]},
            format="json",
        )
        self.assertEqual(refresh.status_code, 401)

    def test_logout_requires_authentication(self):
        response = APIClient().post(
            "/api/auth/logout/",
            {"refresh": self.tokens["refresh"]},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_logout_rejects_invalid_refresh_token(self):
        response = self.client.post(
            "/api/auth/logout/", {"refresh": "not-a-token"}, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_logout_rejects_another_users_refresh_token(self):
        other = User.objects.create_user(
            email="other-logout@example.com",
            password="StrongPass123!",
            display_name="Other User",
        )
        other_login = APIClient().post(
            "/api/auth/login/",
            {"email": other.email, "password": "StrongPass123!"},
            format="json",
        )
        other_refresh = other_login.json()["tokens"]["refresh"]

        response = self.client.post(
            "/api/auth/logout/", {"refresh": other_refresh}, format="json"
        )
        self.assertEqual(response.status_code, 400)

        # The other user's session must remain usable.
        refresh = APIClient().post(
            "/api/auth/refresh/", {"refresh": other_refresh}, format="json"
        )
        self.assertEqual(refresh.status_code, 200)
