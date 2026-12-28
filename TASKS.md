# Канбан «КодВопрос» (соло)

Переносите строки между секциями. Карточка = одна фича. Не больше **2** карточек In progress одновременно.

## Backlog

- [ ] Django-проект `askhub` в `backend/`, `settings.py`, `requirements.txt`
- [ ] Модель пользователя (`AUTH_USER_MODEL`), email-логин
- [ ] Модели Tag / Question / Answer / Comment / Vote / Flag
- [ ] Загрузка `data/tags.json` (management command)
- [ ] Регистрация, вход и выход по токену, `me`
- [ ] Смена пароля, аватар PUT/DELETE
- [ ] API тегов (без пагинации, поиск `istartswith`)
- [ ] CRUD вопросов, фильтры, пагинация `page`/`limit` (дефолт 10)
- [ ] Закрытие вопроса (`close`); ответ на closed/hidden → 400
- [ ] Ответы вложенные + `accept` (только автор вопроса, accepted сверху)
- [ ] Голоса +1/−1 (нельзя за своё; повтор снимает; reputation автора меняется)
- [ ] Комментарии к вопросу/ответу
- [ ] **ML:** дописать `ml/similar.py`, порог из settings
- [ ] **ML:** `GET /api/questions/similar/?q=` и `GET /api/questions/{id}/similar/`
- [ ] Загрузка `data/questions_seed.json` для проверки similar
- [ ] Жалобы Flag: POST; GET/resolve только staff
- [ ] Админка всех моделей
- [ ] Проверить API с готовым Docker Compose и развернуть сервис на учебной ВМ

## In progress

_Пусто_

## Review

_Пусто — сюда то, что гоняете Postman_

## Done

_Пусто_

## Сдача на платформе

- [ ] Пройти все автотесты платформы.
- [ ] Отправить проверенную версию на ревью. После доработок повторить оба шага.
