from rest_framework import status

from tests.base import ApiCase


class TagTests(ApiCase):
    def test_guest_can_read_tags(self):
        self.client.credentials()
        response = self.client.get("/api/tags/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_tags_list_is_not_paginated(self):
        response = self.client.get("/api/tags/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)

    def test_tags_istartswith(self):
        response = self.client.get("/api/tags/?name=Dja")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["slug"], "django")

    def test_create_tag_is_not_allowed(self):
        self.auth(self.user)
        response = self.client.post(
            "/api/tags/",
            {"name": "Hack", "slug": "hack"},
            format="json",
        )
        self.assertIn(
            response.status_code,
            (status.HTTP_403_FORBIDDEN, status.HTTP_405_METHOD_NOT_ALLOWED),
        )
