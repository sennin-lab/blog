import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  /** Helper text shown under the field. Replaced by `error` when set. */
  hint?: ReactNode;
  /** Error message. Marks the field as invalid (aria-invalid). */
  error?: ReactNode;
  /** Content placed inside the field, before the input (e.g. an icon or "¥"). */
  leadingAdornment?: ReactNode;
  /** Content placed inside the field, after the input (e.g. a clear button). */
  trailingAdornment?: ReactNode;
  /** Class name for the outer wrapper. `className` goes to the <input>. */
  wrapperClassName?: string;
}

/**
 * Text input with label, hint, error message, and leading/trailing adornment slots.
 * Forwards its ref to the <input>. An id is generated when none is given.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, leadingAdornment, trailingAdornment, wrapperClassName = '', className = '', id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const msgId = `${inputId}-msg`;
  const message = error ?? hint;

  return (
    <div className={`ui-field${error ? ' has-error' : ''} ${wrapperClassName}`.trim()}>
      {label && (
        <label className="ui-field-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="ui-field-box">
        {leadingAdornment && <span className="ui-field-adorn">{leadingAdornment}</span>}
        <input
          ref={ref}
          {...rest}
          id={inputId}
          className={`ui-field-input ${className}`.trim()}
          aria-invalid={error ? true : rest['aria-invalid']}
          aria-describedby={message ? msgId : rest['aria-describedby']}
        />
        {trailingAdornment && <span className="ui-field-adorn">{trailingAdornment}</span>}
      </div>
      {message && (
        <div id={msgId} className="ui-field-msg">
          {message}
        </div>
      )}
    </div>
  );
});
