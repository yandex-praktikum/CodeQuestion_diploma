# КодВопрос — стартовый репозиторий

Дипломный проект **«КодВопрос»** — учебный аналог Stack Overflow.

Вы пишете **только бэкенд**. Папку `frontend/` **не редактируйте**.

Работайте в `backend/`. Фронтенд, Nginx и оба файла Compose уже настроены. Сверяйте пути, поля и коды ответа с [OpenAPI](docs/openapi-schema.yml). Если текст урока расходится со схемой, следуйте схеме.

## Как сдать диплом

1. Проверьте проект локально и отправьте решение на автотесты платформы.
2. Когда все проверки пройдут, отдельно отправьте эту же версию на ревью через платформу. После доработок повторите оба шага.

Диплом сдан, когда ревьюер принял работу.

## Что уже готово и чего ждут от вас

| Готово в репозитории | Делаете вы |
|---|---|
| `frontend/` — запечатанный SPA «КодВопрос» | Django-проект в `backend/` |
| `docs/openapi-schema.yml` — закон API | модели, миграции, админка |
| `postman_collection/` | auth, CRUD, права, голоса, жалобы |
| `backend/tests/` | локальные проверки API с помощью `pytest` |
| `data/` — теги и seed-вопросы | management-команды загрузки |
| `infra/` + compose-каркас | Dockerfile бэкенда, `requirements.txt`, wiring `DB_HOST` |
| `backend/ml/similar.py` — заготовка с TODO | алгоритм similar и эндпоинты |

## Что внутри

| Папка / файл | Назначение |
|---|---|
| `frontend/` | SPA «КодВопрос» (React). Не трогать |
| `docs/` | Спецификация OpenAPI |
| `data/` | Теги и seed-вопросы для ML |
| `backend/` | Сюда Django-проект. Сейчас заготовка `ml/similar.py`, тесты в `tests/`, примеры Docker/requirements |
| `infra/` | Dockerfile nginx; в compose сервис называется `gateway` |
| `postman_collection/` | Коллекция запросов |
| `backend/tests/` | Контрактные тесты по модулям. Запуск: `pytest` из `backend/` |
| `TASKS.md` | Канбан на 2–3 недели |
| `docker-compose.preview.yml` | Превью UI + docs **без** бэкенда, порт **8080** |
| `docker-compose.yml` | Полный стек студента, порт **8080** |

## Быстрый старт (превью UI)

```bash
docker compose -f docker-compose.preview.yml up --build
```

Откройте http://localhost:8080 и http://localhost:8080/api/docs/

## Стек бэкенда

- Python **3.14** (нужен wheel scikit-learn 1.9.1)
- Django **5.2.12**
- DRF, Djoser (**Token**, не JWT), вход по email
- Пагинация `page` + `limit`, по умолчанию **10**
- **scikit-learn** `1.9.1` — поиск дубликатов (урок про TF-IDF / similar)
- Pillow, Gunicorn, PostgreSQL 16

Версии зависимостей бэкенда указаны в `backend/requirements.example.txt`. При сборке Docker-образа дополнительно устанавливается драйвер PostgreSQL `psycopg[binary]==3.2.13`.

## Что реализовать

Весь Django/DRF-слой:

- кастомный User (`AUTH_USER_MODEL`), регистрация, login по email, `auth_token`, `me`, `set_password`, аватар;
- Tag, Question, Answer, Comment, Vote, Flag;
- пагинация, фильтры, close, accept (один accepted, **сверху списка**), голоса с toggle, репутация автора = сумма голосов;
- нельзя отвечать на `closed` / `hidden`;
- Flags: POST любому auth; GET и resolve только staff;
- `ml/similar.py` + `GET /api/questions/similar/?q=` (пустой `q` → 400) и `GET /api/questions/{id}/similar/`;
- загрузка `data/tags.json` и `data/questions_seed.json`;
- админка User, Tag, Question, Answer, Flag (фильтр pending);
- compose: gateway + db + backend + frontend.

Подробное ТЗ — в уроке «Стартер, OpenAPI и стек», контракт полей — в `docs/`.

## Деплой

Для полного `docker compose up` скопируйте:

- `backend/Dockerfile.example` → `backend/Dockerfile`
- `backend/entrypoint.sh.example` → `backend/entrypoint.sh`
- `backend/requirements.example.txt` → `backend/requirements.txt`

Создайте Django-проект командой `django-admin startproject askhub .` из `backend/`. После реализации API остановите превью командой `docker compose -f docker-compose.preview.yml down` из корня проекта. Файл `.env` **не обязателен**: в compose есть значения по умолчанию. Чтобы переопределить секреты и `SIMILARITY_THRESHOLD`, скопируйте `.env.example` → `.env`. Не коммитьте `.env`.

Превью UI без бэкенда: `docker compose -f docker-compose.preview.yml up --build`.

Полный стек студента слушает **8080**. Эталон преподавателя (вам не выдаётся) — 8081.

Команды фронтенда (`npm test`, e2e) вам не обязательны для сдачи. Если запускаете e2e из `frontend/`, укажите свой стенд: `E2E_BASE_URL=http://127.0.0.1:8080 npm run e2e`.

## Тесты бэкенда

Когда Django-проект в `backend/` уже поднимается, из этой папки:

```bash
pytest
pytest tests/test_auth.py
pytest tests/test_questions.py
```

`pytest` без пути прогоняет все модули. В выводе каждый файл — отдельный блок: auth, теги, вопросы, ответы, голоса, комментарии, поиск дубликатов, жалобы, seed. Красный файл смотрите отдельно, не смешивая с остальными.

Нужны `pytest` и `pytest-django` из `backend/requirements.example.txt`. Пока нет `manage.py` и приложений, импорт упадёт: это ожидаемо, тесты запускают после каркаса проекта.

## Фронтенд (запечатан)

SPA «КодВопрос»: React 19 + TypeScript + Vite. Студенты **не правят** `frontend/`.

Команды внутри `frontend/` нужны, только если вы проверяете сборку у себя. Для сдачи достаточно, чтобы gateway отдавал собранный фронт из compose.

| Маршрут | Кто |
|---|---|
| `/`, `/questions/:id`, `/search?q=` | все: лента, карточка, поиск в шапке (текст + похожие по смыслу) |
| `/login`, `/register` | гости |
| `/ask`, `/profile`, `/questions/:id/edit` | пользователь |
| `/moderation` | staff (`is_staff`), очередь `/api/flags/` |
| `/admin/` | Django Admin: CRUD пользователей, тегов, контента. Не дублируется в SPA |

## Где открыть спецификацию

В превью и полной сборке откройте [Redoc](http://localhost:8080/api/docs/) или [скачайте YAML](http://localhost:8080/api/schema.yml). Если Redoc не загрузился, откройте [локальный файл](docs/openapi-schema.yml).
