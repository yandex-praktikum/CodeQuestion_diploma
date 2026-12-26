from rest_framework import status

from forum.models import Answer

from tests.base import ApiCase


class QuestionTests(ApiCase):
    def test_guest_can_read_questions(self):
        self.client.credentials()
        response = self.client.get("/api/questions/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_guest_cannot_create_question(self):
        response = self.client.post(
            "/api/questions/",
            {
                "title": "Без токена",
                "body": "Тело",
                "tags": [self.tag_django.id],
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_question_and_pagination_uses_page(self):
        self.auth(self.user)
        for index in range(11):
            self.client.post(
                "/api/questions/",
                {
                    "title": f"Вопрос {index}",
                    "body": "Тело",
                    "tags": [self.tag_django.id],
                },
                format="json",
            )

        page1 = self.client.get("/api/questions/?page=1&limit=10")
        self.assertEqual(page1.status_code, status.HTTP_200_OK)
        self.assertEqual(len(page1.data["results"]), 10)
        self.assertIn("count", page1.data)
        self.assertIn("page=2", page1.data["next"] or "")

        page2 = self.client.get("/api/questions/?page=2&limit=10")
        self.assertEqual(page2.status_code, status.HTTP_200_OK)
        self.assertEqual(len(page2.data["results"]), 1)

    def test_default_page_size_is_ten_without_limit(self):
        self.auth(self.user)
        for index in range(11):
            self.client.post(
                "/api/questions/",
                {
                    "title": f"Дефолт {index}",
                    "body": "Тело",
                    "tags": [self.tag_python.id],
                },
                format="json",
            )
        response = self.client.get("/api/questions/?page=1")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 10)

    def test_questions_ordered_newest_first(self):
        older_id = self.create_question(self.user, title="Старый")
        newer_id = self.create_question(self.user, title="Новый")
        listing = self.client.get("/api/questions/")
        ids = [item["id"] for item in listing.data["results"]]
        self.assertLess(ids.index(newer_id), ids.index(older_id))

    def test_non_author_cannot_patch_question(self):
        question_id = self.create_question(self.user)
        self.auth(self.other)
        response = self.client.patch(
            f"/api/questions/{question_id}/",
            {"title": "Чужое"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_question_filters(self):
        q_django = self.create_question(self.user, title="Django фильтр")
        self.create_question(
            self.other,
            title="Python фильтр",
            tags=[self.tag_python.id],
        )
        Answer.objects.create(
            question_id=q_django,
            author=self.other,
            body="Ответ",
            is_accepted=True,
        )

        by_tag = self.client.get("/api/questions/?tags=django")
        tag_ids = {item["id"] for item in by_tag.data["results"]}
        self.assertIn(q_django, tag_ids)

        by_author = self.client.get(f"/api/questions/?author={self.user.id}")
        for item in by_author.data["results"]:
            self.assertEqual(item["author"]["id"], self.user.id)

        by_search = self.client.get("/api/questions/?search=Django%20фильтр")
        self.assertTrue(
            any(item["id"] == q_django for item in by_search.data["results"])
        )

        answered = self.client.get("/api/questions/?is_answered=true")
        answered_ids = {item["id"] for item in answered.data["results"]}
        self.assertIn(q_django, answered_ids)

        unanswered = self.client.get("/api/questions/?is_answered=false")
        unanswered_ids = {item["id"] for item in unanswered.data["results"]}
        self.assertNotIn(q_django, unanswered_ids)
