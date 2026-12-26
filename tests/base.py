from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from forum.models import Tag

User = get_user_model()

TINY_PNG = (
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAgMAAABieywaAAAAC"
    "VBMVEUAAAD///9fX1/S0ecCAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAACklEQVQImWNoAAA"
    "AggCByxOyYQAAAABJRU5ErkJggg=="
)


class ApiCase(APITestCase):
    """Общие пользователи и теги для контрактных тестов."""

    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create_user(
            email="alice@example.com",
            username="alice",
            first_name="Alice",
            last_name="A",
            password="complexpass123",
        )
        cls.other = User.objects.create_user(
            email="bob@example.com",
            username="bob",
            first_name="Bob",
            last_name="B",
            password="complexpass123",
        )
        cls.staff = User.objects.create_user(
            email="mod@example.com",
            username="mod",
            first_name="Mod",
            last_name="M",
            password="complexpass123",
            is_staff=True,
        )
        cls.tag_django = Tag.objects.create(name="Django", slug="django")
        cls.tag_python = Tag.objects.create(name="Python", slug="python")

    def setUp(self):
        self.client.credentials()
        User.objects.filter(
            pk__in=(self.user.pk, self.other.pk, self.staff.pk)
        ).update(reputation=0)
        self.user.refresh_from_db()
        self.other.refresh_from_db()
        self.staff.refresh_from_db()

    def auth(self, user):
        token, _ = Token.objects.get_or_create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")

    def create_question(self, user, **overrides):
        self.auth(user)
        payload = {
            "title": "Как установить Django на Windows?",
            "body": "Нужна инструкция",
            "tags": [self.tag_django.id],
            **overrides,
        }
        response = self.client.post("/api/questions/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        return response.data["id"]
