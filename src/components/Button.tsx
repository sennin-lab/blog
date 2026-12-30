import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  leadingIcon?: ReactNode;
  fullWidth?: boolean;
}

// ブログ用の簡易ボタン（ライブラリに Button が含まれていないため）
export function Button({ variant = 'primary', size = 'md', leadingIcon, fullWidth, className = '', children, ...rest }: ButtonProps) {
  const cls = ['blog-btn', `blog-btn-${variant}`, `blog-btn-${size}`, fullWidth ? 'is-full' : '', className].filter(Boolean).join(' ');
  return (
    <button type="button" {...rest} className={cls}>
      {leadingIcon && <span className="blog-btn-icon">{leadingIcon}</span>}
      <span>{children}</span>
    </button>
  );
}
