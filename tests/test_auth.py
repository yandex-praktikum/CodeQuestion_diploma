from rest_framework import status

from tests.base import TINY_PNG, ApiCase


class AuthTests(ApiCase):
    def test_register_and_login(self):
        response = self.client.post(
            "/api/users/",
            {
                "email": "carol@example.com",
                "username": "carol",
                "password": "complexpass123",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        login = self.client.post(
            "/api/auth/token/login/",
            {"email": "carol@example.com", "password": "complexpass123"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn("auth_token", login.data)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Token {login.data['auth_token']}"
        )
        me = self.client.get("/api/users/me/")
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertIn("is_staff", me.data)
        self.assertFalse(me.data["is_staff"])
        self.assertEqual(me.data["reputation"], 0)

    def test_email_is_read_only_on_me(self):
        self.auth(self.user)
        response = self.client.patch(
            "/api/users/me/",
            {"email": "new-alice@example.com", "first_name": "Alice"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "alice@example.com")
        self.assertEqual(self.user.first_name, "Alice")

    def test_username_me_is_rejected(self):
        response = self.client.post(
            "/api/users/",
            {
                "email": "me-user@example.com",
                "username": "me",
                "password": "complexpass123",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_set_password(self):
        self.auth(self.user)
        response = self.client.post(
            "/api/users/set_password/",
            {
                "current_password": "complexpass123",
                "new_password": "EvenStronger456",
            },
            format="json",
        )
        self.assertIn(
            response.status_code,
            (status.HTTP_204_NO_CONTENT, status.HTTP_200_OK),
        )
        self.client.credentials()
        login = self.client.post(
            "/api/auth/token/login/",
            {"email": "alice@example.com", "password": "EvenStronger456"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.user.set_password("complexpass123")
        self.user.save(update_fields=["password"])

    def test_avatar_put_and_delete(self):
        self.auth(self.user)
        put = self.client.put(
            "/api/users/me/avatar/",
            {"avatar": TINY_PNG},
            format="json",
        )
        self.assertEqual(put.status_code, status.HTTP_200_OK)
        self.assertIn("avatar", put.data)
        self.assertTrue(put.data["avatar"])

        delete = self.client.delete("/api/users/me/avatar/")
        self.assertEqual(delete.status_code, status.HTTP_204_NO_CONTENT)
        self.user.refresh_from_db()
        self.assertFalse(bool(self.user.avatar))
