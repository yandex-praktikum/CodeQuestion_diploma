import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { QuestionCard } from '@/features/question/QuestionCard';
import type { Question } from '@/entities/types';

const question: Question = {
  id: 7,
  title: 'Почему Vite собирает hashed assets?',
  body: 'body',
  author: { id: 1, username: 'nika', reputation: 10, avatar: null },
  tags: [{ id: 2, name: 'React', slug: 'react' }],
  status: 'open',
  score: 4,
  answers_count: 3,
  is_answered: true,
  created_at: '2026-03-01T10:00:00Z',
};

describe('QuestionCard', () => {
  it('renders title, score and answered state without color-only cues', () => {
    render(
      <MemoryRouter>
        <QuestionCard question={question} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: question.title })).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText(/есть принятый ответ/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'React' })).toHaveAttribute('href', '/?tags=react');
  });
});
