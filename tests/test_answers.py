from rest_framework import status

from forum.models import Answer, Question

from tests.base import ApiCase


class AnswerTests(ApiCase):
    def test_accept_answer_only_question_author(self):
        question_id = self.create_question(self.user)
        self.auth(self.other)
        created = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "PageNumberPagination"},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        answer_id = created.data["id"]

        forbidden = self.client.post(f"/api/answers/{answer_id}/accept/")
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.auth(self.user)
        ok = self.client.post(f"/api/answers/{answer_id}/accept/")
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.assertTrue(Answer.objects.get(pk=answer_id).is_accepted)

    def test_accepted_answer_is_listed_first(self):
        question_id = self.create_question(self.user, title="Порядок ответов")
        self.auth(self.other)
        first = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "первый"},
            format="json",
        ).data["id"]
        second = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "второй"},
            format="json",
        ).data["id"]

        self.auth(self.user)
        self.client.post(f"/api/answers/{second}/accept/")

        listing = self.client.get(f"/api/questions/{question_id}/answers/")
        self.assertEqual(listing.data[0]["id"], second)
        self.assertTrue(listing.data[0]["is_accepted"])
        self.assertEqual(listing.data[1]["id"], first)

        detail = self.client.get(f"/api/questions/{question_id}/")
        self.assertEqual(detail.data["answers"][0]["id"], second)

    def test_accept_replaces_previous_accepted(self):
        question_id = self.create_question(self.user)
        self.auth(self.other)
        a1 = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "один"},
            format="json",
        ).data["id"]
        a2 = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "два"},
            format="json",
        ).data["id"]
        self.auth(self.user)
        self.client.post(f"/api/answers/{a1}/accept/")
        self.client.post(f"/api/answers/{a2}/accept/")
        self.assertEqual(
            Answer.objects.filter(question_id=question_id, is_accepted=True).count(),
            1,
        )
        self.assertTrue(Answer.objects.get(pk=a2).is_accepted)
        self.assertFalse(Answer.objects.get(pk=a1).is_accepted)

    def test_cannot_answer_closed_question(self):
        question_id = self.create_question(self.user, title="Закрытый")
        self.auth(self.user)
        closed = self.client.post(f"/api/questions/{question_id}/close/")
        self.assertEqual(closed.status_code, status.HTTP_200_OK)
        self.assertEqual(closed.data["status"], Question.STATUS_CLOSED)

        self.auth(self.other)
        response = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "Поздно"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_root_answers_create_method_not_allowed(self):
        self.auth(self.user)
        response = self.client.post(
            "/api/answers/",
            {"body": "Без question_pk"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_cannot_answer_hidden_question(self):
        question_id = self.create_question(self.user, title="Скрытый")
        self.auth(self.other)
        flag_id = self.client.post(
            "/api/flags/",
            {"reason": "spam", "question": question_id},
            format="json",
        ).data["id"]
        self.auth(self.staff)
        resolve = self.client.post(
            f"/api/flags/{flag_id}/resolve/",
            {"action": "hide"},
            format="json",
        )
        self.assertEqual(resolve.status_code, status.HTTP_200_OK)
        self.assertEqual(
            Question.objects.get(pk=question_id).status,
            Question.STATUS_HIDDEN,
        )
        self.auth(self.other)
        response = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "Поздно"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue(Question.objects.filter(pk=question_id).exists())
