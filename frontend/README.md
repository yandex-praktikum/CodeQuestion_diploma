# Frontend «КодВопрос»

Запечатанный SPA. Студенты **не правят** эту папку.

## Стек

React 19, TypeScript, Vite, React Router, TanStack Query, Zod.

## Команды

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

Локально с прокси на уже поднятый gateway:

```bash
npm run dev
```

E2E (стенд должен отвечать, по умолчанию http://127.0.0.1:8081):

```bash
npx playwright install chromium
npm run e2e
```

Staff vs admin: `/moderation` — очередь жалоб (`is_staff`). `/admin/` — Django Admin, ссылка в профиле сотрудника. CRUD пользователей и тегов в SPA нет.

## Маршруты

| Путь | Кто |
|---|---|
| `/` | все |
| `/questions/:id` | все |
| `/search?q=` | все |
| `/login`, `/register` | гости |
| `/ask`, `/profile`, `/questions/:id/edit` | пользователь |
| `/moderation` | `is_staff` |
| `/admin/` | Django Admin (не SPA) |
