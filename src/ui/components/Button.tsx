import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and disables the button. */
  loading?: boolean;
  /** Icon placed before the label. */
  leadingIcon?: ReactNode;
  /** Icon placed after the label. */
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
}

/**
 * Button with variants, sizes, a loading state, and icon slots.
 * Any other props (onClick, form, aria-*, etc.) are passed to the native <button>.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const cls = [
    'ui-btn',
    `ui-btn-${variant}`,
    `ui-btn-${size}`,
    fullWidth ? 'is-full' : '',
    loading ? 'is-loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      {...rest}
      className={cls}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading && <span className="ui-btn-spin" aria-hidden="true" />}
      {leadingIcon && <span className="ui-btn-icon">{leadingIcon}</span>}
      {children != null && <span className="ui-btn-label">{children}</span>}
      {trailingIcon && <span className="ui-btn-icon">{trailingIcon}</span>}
    </button>
  );
}
