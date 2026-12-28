import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const stamp = Date.now();
const password = 'ComplexPass123';

test('home loads and docs stay available', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /КодВопрос/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Вопросы' })).toBeVisible();
});

test('search empty query is not sent as 400 from header', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Поиск по вопросам').fill('');
  await page.getByRole('button', { name: 'Найти' }).click();
  await expect(page).toHaveURL('/');
});

test('register, ask, similar, answer and vote', async ({ page }) => {
  const authorEmail = `author${stamp}@example.com`;
  const authorName = `author${stamp}`;
  const voterEmail = `voter${stamp}@example.com`;
  const voterName = `voter${stamp}`;

  await page.goto('/register');
  await page.getByLabel('Имя пользователя').fill(authorName);
  await page.getByLabel('Email').fill(authorEmail);
  await page.getByLabel('Пароль').fill(password);
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(page.getByRole('link', { name: authorName })).toBeVisible({ timeout: 20_000 });

  await page.goto('/ask');
  await page.getByLabel('Заголовок').fill('Как поставить Django на Windows для диплома');
  await page.getByLabel('Подробности').fill('Нужен пошаговый гайд по установке Django и запуску проекта.');
  const tags = page.getByLabel('Теги');
  await expect(tags.locator('option')).not.toHaveCount(0, { timeout: 15_000 });
  await tags.selectOption({ index: 0 });
  await page.getByRole('button', { name: 'Опубликовать' }).click();
  await expect(page).toHaveURL(/\/questions\/\d+/, { timeout: 20_000 });
  const questionUrl = page.url();

  await page.goto('/search?q=Django%20Windows');
  await expect(page.getByRole('heading', { name: /Результаты/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Похожие формулировки' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'В тексте' })).toBeVisible();

  await page.getByRole('button', { name: 'Выйти' }).click();
  await page.goto('/register');
  await page.getByLabel('Имя пользователя').fill(voterName);
  await page.getByLabel('Email').fill(voterEmail);
  await page.getByLabel('Пароль').fill(password);
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(page.getByRole('link', { name: voterName })).toBeVisible({ timeout: 20_000 });

  await page.goto(questionUrl);
  await page.getByRole('button', { name: 'Голос за' }).click();
  await page.getByLabel('Текст ответа').fill('Установите Python, затем pip install Django и django-admin startproject.');
  await page.getByRole('button', { name: 'Отправить' }).click();
  await expect(page.getByText(/Установите Python/)).toBeVisible({ timeout: 15_000 });
});

test('staff can open moderation queue', async ({ page }) => {
  const email = process.env.E2E_STAFF_EMAIL ?? 'staff@example.com';
  const staffPassword = process.env.E2E_STAFF_PASSWORD ?? 'StaffPass123!';
  const composeFile =
    process.env.E2E_COMPOSE ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docker-compose.yml');

  try {
    execSync(
      `docker compose -f "${composeFile}" exec -T backend python manage.py shell -c "from django.contrib.auth import get_user_model; U=get_user_model(); u, _ = U.objects.get_or_create(email='${email}', defaults={'username': 'staff'}); u.is_staff=True; u.is_superuser=True; u.set_password('${staffPassword}'); u.save()"`,
      { stdio: 'pipe' },
    );
  } catch {
    test.skip(true, 'backend container is not available for staff setup');
  }

  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Пароль').fill(staffPassword);
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByRole('link', { name: 'Модерация' })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('link', { name: 'Модерация' }).click();
  await expect(page.getByRole('heading', { name: 'Модерация' })).toBeVisible();
  await expect(page.getByText(/Очередь пуста|pending|Скрыть/)).toBeVisible();
});
