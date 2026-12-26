from rest_framework import status

from forum.models import Answer, Question

from tests.base import ApiCase


class FlagTests(ApiCase):
    def test_flags_staff_only_and_hide_question(self):
        question_id = self.create_question(self.user, title="Спам?")
        self.auth(self.other)
        created = self.client.post(
            "/api/flags/",
            {"reason": "spam", "question": question_id},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        flag_id = created.data["id"]

        listing = self.client.get("/api/flags/")
        self.assertEqual(listing.status_code, status.HTTP_403_FORBIDDEN)
        retrieve = self.client.get(f"/api/flags/{flag_id}/")
        self.assertEqual(retrieve.status_code, status.HTTP_403_FORBIDDEN)

        self.auth(self.staff)
        staff_list = self.client.get("/api/flags/")
        self.assertEqual(staff_list.status_code, status.HTTP_200_OK)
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

        self.client.credentials()
        public = self.client.get("/api/questions/")
        ids = [item["id"] for item in public.data["results"]]
        self.assertNotIn(question_id, ids)

    def test_flag_hide_deletes_answer(self):
        question_id = self.create_question(self.user)
        self.auth(self.other)
        answer_id = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "Спам-ответ"},
            format="json",
        ).data["id"]
        flag_id = self.client.post(
            "/api/flags/",
            {"reason": "spam answer", "answer": answer_id},
            format="json",
        ).data["id"]

        self.auth(self.staff)
        resolve = self.client.post(
            f"/api/flags/{flag_id}/resolve/",
            {"action": "hide"},
            format="json",
        )
        self.assertEqual(resolve.status_code, status.HTTP_200_OK)
        self.assertFalse(Answer.objects.filter(pk=answer_id).exists())
        self.assertEqual(
            Question.objects.get(pk=question_id).status,
            Question.STATUS_OPEN,
        )
