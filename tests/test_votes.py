from rest_framework import status

from forum.models import Answer, Question

from tests.base import ApiCase


class VoteTests(ApiCase):
    def test_cannot_vote_own_question(self):
        question_id = self.create_question(self.user, title="Свой")
        self.auth(self.user)
        response = self.client.post(
            f"/api/questions/{question_id}/vote/",
            {"value": 1},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.auth(self.other)
        ok = self.client.post(
            f"/api/questions/{question_id}/vote/",
            {"value": 1},
            format="json",
        )
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.assertEqual(Question.objects.get(pk=question_id).score, 1)
        self.user.refresh_from_db()
        self.assertEqual(self.user.reputation, 1)

    def test_vote_toggle_updates_score_and_reputation(self):
        question_id = self.create_question(self.user, title="Голосование")
        self.user.reputation = 0
        self.user.save(update_fields=["reputation"])

        self.auth(self.other)
        self.client.post(
            f"/api/questions/{question_id}/vote/",
            {"value": 1},
            format="json",
        )
        toggle = self.client.post(
            f"/api/questions/{question_id}/vote/",
            {"value": 1},
            format="json",
        )
        self.assertEqual(toggle.status_code, status.HTTP_200_OK)
        self.assertEqual(Question.objects.get(pk=question_id).score, 0)
        self.user.refresh_from_db()
        self.assertEqual(self.user.reputation, 0)

        self.client.post(
            f"/api/questions/{question_id}/vote/",
            {"value": -1},
            format="json",
        )
        self.assertEqual(Question.objects.get(pk=question_id).score, -1)
        self.user.refresh_from_db()
        self.assertEqual(self.user.reputation, -1)

    def test_answer_vote(self):
        question_id = self.create_question(self.user)
        self.auth(self.other)
        answer_id = self.client.post(
            f"/api/questions/{question_id}/answers/",
            {"body": "Ответ"},
            format="json",
        ).data["id"]

        self.auth(self.user)
        ok = self.client.post(
            f"/api/answers/{answer_id}/vote/",
            {"value": 1},
            format="json",
        )
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.assertEqual(ok.data["score"], 1)
        self.assertEqual(Answer.objects.get(pk=answer_id).score, 1)
