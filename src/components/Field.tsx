import type { InputHTMLAttributes, ReactNode } from 'react';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function TextField({ label, error, id, ...rest }: TextFieldProps) {
  const inputId = id ?? `f-${label}`;
  return (
    <label className="blog-field" htmlFor={inputId}>
      <span className="blog-field-label">{label}</span>
      <input id={inputId} className={`blog-field-input${error ? ' is-error' : ''}`} {...rest} />
      {error && <span className="blog-field-error" role="alert">{error}</span>}
    </label>
  );
}

export interface CheckboxFieldProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  indeterminate?: boolean;
}

export function CheckboxField({ checked, onChange, label, indeterminate = false }: CheckboxFieldProps) {
  return (
    <label className="blog-check">
      <input
        type="checkbox"
        checked={checked}
        ref={(el) => {
          if (el) el.indeterminate = indeterminate;
        }}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
