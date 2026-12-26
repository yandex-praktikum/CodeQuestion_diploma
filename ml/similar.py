"""Поиск похожих вопросов (TF-IDF + cosine).

Урок про similar рассказывает, как дописать этот модуль.
Не вызывайте sklearn прямо из views — держите логику здесь.
"""

from __future__ import annotations

# TODO: импортируйте TfidfVectorizer и cosine_similarity из sklearn


def find_similar(query: str, questions, *, threshold: float = 0.3, limit: int = 5):
    """Вернуть список словарей ``{id, title, similarity}``.

    :param query: текст запроса (непустой — проверка на уровне view)
    :param questions: iterable объектов с полями ``id``, ``title``
                      (и желательно ``body`` — можно склеивать title+body)
    :param threshold: минимальная cosine similarity
    :param limit: максимум результатов
    """
    # TODO:
    # 1. Собрать корпус текстов из questions
    # 2. Если корпус пуст — вернуть []
    # 3. vectorizer = TfidfVectorizer()
    # 4. matrix = vectorizer.fit_transform([query, *corpus])
    # 5. scores = cosine_similarity(...).flatten()
    # 6. Отфильтровать < threshold, отсортировать desc, обрезать limit
    # 7. При ValueError (пустой словарь токенов) вернуть []
    # 8. Вернуть [{id, title, similarity}, ...]
    raise NotImplementedError('Реализуйте find_similar по уроку про поиск дубликатов')
