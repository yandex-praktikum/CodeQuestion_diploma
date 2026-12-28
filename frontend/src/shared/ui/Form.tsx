import {
  cloneElement,
  isValidElement,
  useId,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

export function Button({
  children,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
  const cls = ['btn', variant === 'ghost' && 'btn--ghost', variant === 'danger' && 'btn--danger']
    .filter(Boolean)
    .join(' ');
  return (
    <button className={cls} type={props.type ?? 'button'} {...props}>
      {children}
    </button>
  );
}

export function Field({
  label,
  error,
  htmlFor,
  children,
}: {
  label: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const errorId = `${id}-error`;
  let control = children;
  if (isValidElement(children)) {
    const child = children as ReactElement<{
      id?: string;
      'aria-invalid'?: boolean;
      'aria-describedby'?: string;
    }>;
    control = cloneElement(child, {
      id: child.props.id ?? id,
      'aria-invalid': Boolean(error) || child.props['aria-invalid'],
      'aria-describedby': error ? errorId : child.props['aria-describedby'],
    });
  }

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {control}
      {error ? (
        <span id={errorId} className="field__error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function Banner({
  children,
  tone = 'info',
}: {
  children: ReactNode;
  tone?: 'info' | 'error' | 'ok';
}) {
  const role = tone === 'error' ? 'alert' : 'status';
  return (
    <div className={`banner banner--${tone}`} role={role}>
      {children}
    </div>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="stack" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Загрузка</span>
      {Array.from({ length: lines }, (_, i) => (
        <div className="skeleton" key={i} style={{ height: i === 0 ? 28 : 16 }} aria-hidden="true" />
      ))}
    </div>
  );
}
