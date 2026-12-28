import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Banner, Field } from '@/shared/ui/Form';

describe('form primitives', () => {
  it('associates a visible label with the control', () => {
    render(
      <Field label="Причина жалобы">
        <input />
      </Field>,
    );
    expect(screen.getByLabelText('Причина жалобы')).toBeInTheDocument();
  });

  it('announces field and banner errors to assistive tech', () => {
    render(
      <>
        <Field label="Email" error="Некорректный email">
          <input />
        </Field>
        <Banner tone="error">Сервер отклонил запрос</Banner>
      </>,
    );
    expect(screen.getByText('Некорректный email')).toHaveAttribute('role', 'alert');
    expect(screen.getByText('Сервер отклонил запрос')).toHaveAttribute('role', 'alert');
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });
});
