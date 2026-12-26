from rest_framework import status

from tests.base import ApiCase


class CommentTests(ApiCase):
    def test_comments_on_question_and_answer(self):
        question_id = self.create_question(self.user)
        self.auth(self.other)
        answer_id = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "Ответ"},
            format="json",
        ).data["id"]

        on_question = self.client.post(
            "/api/comments/",
            {"text": "Комментарий к вопросу", "question": question_id},
            format="json",
        )
        self.assertEqual(on_question.status_code, status.HTTP_201_CREATED)

        on_answer = self.client.post(
            "/api/comments/",
            {"text": "Комментарий к ответу", "answer": answer_id},
            format="json",
        )
        self.assertEqual(on_answer.status_code, status.HTTP_201_CREATED)

        both = self.client.post(
            "/api/comments/",
            {
                "text": "Две цели",
                "question": question_id,
                "answer": answer_id,
            },
            format="json",
        )
        self.assertEqual(both.status_code, status.HTTP_400_BAD_REQUEST)

        listing = self.client.get(f"/api/comments/?question={question_id}")
        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        self.assertTrue(len(listing.data) >= 1)

    def test_delete_own_comment(self):
        question_id = self.create_question(self.user)
        self.auth(self.other)
        created = self.client.post(
            "/api/comments/",
            {"text": "Удалить", "question": question_id},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        deleted = self.client.delete(f"/api/comments/{created.data['id']}/")
        self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)
