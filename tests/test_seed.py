from django.core.management import call_command
from rest_framework import status

from tests.base import ApiCase


class SeedTests(ApiCase):
    def test_load_seed_commands(self):
        call_command("load_tags")
        call_command("load_questions")
        self.client.credentials()
        tags = self.client.get("/api/tags/")
        self.assertEqual(tags.status_code, status.HTTP_200_OK)
        self.assertIsInstance(tags.data, list)
        self.assertGreaterEqual(len(tags.data), 10)
        questions = self.client.get("/api/questions/")
        self.assertEqual(questions.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(questions.data["count"], 20)
