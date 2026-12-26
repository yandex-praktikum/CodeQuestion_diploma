from rest_framework import status

from forum.models import Question
from ml.similar import find_similar

from tests.base import ApiCase


class SimilarTests(ApiCase):
    def test_similar_empty_query_400(self):
        response = self.client.get("/api/questions/similar/?q=")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_similar_orders_by_similarity(self):
        q1 = Question.objects.create(
            author=self.user,
            title="Как установить Django на Windows?",
            body="Пошаговая установка Django 5",
        )
        q1.tags.add(self.tag_django)
        q2 = Question.objects.create(
            author=self.user,
            title="Как поставить Django 5 в Windows?",
            body="Установка Django на Windows 11",
        )
        q2.tags.add(self.tag_django)
        q3 = Question.objects.create(
            author=self.user,
            title="Как настроить nginx перед gunicorn?",
            body="Прокси и статика",
        )
        q3.tags.add(self.tag_python)

        response = self.client.get(
            "/api/questions/similar/",
            {"q": "Как поставить Django на Windows", "limit": 5},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 2)
        for item in response.data:
            self.assertIn("id", item)
            self.assertIn("title", item)
            self.assertIn("similarity", item)
        scores = [item["similarity"] for item in response.data]
        self.assertEqual(scores, sorted(scores, reverse=True))
        top_ids = {item["id"] for item in response.data[:2]}
        self.assertTrue(q1.id in top_ids or q2.id in top_ids)

        by_id = self.client.get(f"/api/questions/{q1.id}/similar/")
        self.assertEqual(by_id.status_code, status.HTTP_200_OK)
        self.assertFalse(any(item["id"] == q1.id for item in by_id.data))

    def test_similar_limit_is_capped(self):
        for index in range(6):
            Question.objects.create(
                author=self.user,
                title=f"Django Windows установка {index}",
                body="Как установить Django на Windows по шагам",
            )
        response = self.client.get(
            "/api/questions/similar/",
            {"q": "Django Windows установка", "limit": 1000},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertLessEqual(len(response.data), 20)

    def test_find_similar_unit(self):
        q1 = Question.objects.create(
            author=self.user,
            title="Что такое REST API?",
            body="Основы REST",
        )
        q2 = Question.objects.create(
            author=self.user,
            title="Объясните REST API простыми словами",
            body="Ресурсы и методы",
        )
        q3 = Question.objects.create(
            author=self.user,
            title="Как сделать rebase в Git?",
            body="Git rebase vs merge",
        )
        results = find_similar(
            "REST API простыми словами",
            Question.objects.all(),
            threshold=0.1,
            limit=5,
        )
        ids = [item["id"] for item in results]
        self.assertIn(q1.id, ids)
        self.assertIn(q2.id, ids)
        self.assertNotEqual(ids[0], q3.id)
