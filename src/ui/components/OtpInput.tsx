import { useEffect, useId, useRef, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';

export interface OtpInputProps {
  /** Number of digits. Default: 6. */
  length?: number;
  /** Controlled digits, e.g. "12". */
  value: string;
  onChange: (value: string) => void;
  /** Called once when all digits are filled. */
  onComplete?: (value: string) => void;
  /** Error message. Shows it under the boxes and plays a short shake. */
  error?: ReactNode;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Accessible label for the whole group. */
  label?: string;
  className?: string;
}

/**
 * One-time code input (for SMS or email codes). Each digit has its own box. Typing advances the focus,
 * Backspace moves back, arrow keys move between boxes, and pasting fills the boxes from the current one.
 * Only digits are accepted. The first box uses autocomplete="one-time-code" so phones can fill it in.
 */
export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  error,
  disabled = false,
  autoFocus = false,
  label = '認証コード',
  className = '',
}: OtpInputProps) {
  const id = useId();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const pending = useRef<number | null>(null);

  // Move focus after a state update has rendered the new digits.
  useEffect(() => {
    if (pending.current !== null) {
      refs.current[pending.current]?.focus();
      pending.current = null;
    }
  });

  const digits = value.replace(/\D/g, '').slice(0, length);

  const commit = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    if (clean === digits) return;
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
  };

  const focusAt = (i: number) => {
    const target = Math.max(0, Math.min(length - 1, i));
    pending.current = target;
    if (refs.current[target]) {
      refs.current[target]?.focus();
      pending.current = null;
    }
  };

  const onInput = (i: number, raw: string) => {
    const typed = raw.replace(/\D/g, '').slice(-1);
    if (!typed) {
      // Cleared (e.g. Delete key): drop this digit and everything after it.
      commit(digits.slice(0, i));
      return;
    }
    // Typing replaces the digit at i and drops any digits after it, so the code stays contiguous.
    commit(digits.slice(0, i) + typed);
    if (i < length - 1) focusAt(i + 1);
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (i < digits.length) {
        // The box has a digit: clear it and everything after it.
        commit(digits.slice(0, i));
        return;
      }
      if (i > 0) {
        // The box is empty: step back and clear the previous digit.
        commit(digits.slice(0, i - 1));
        focusAt(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusAt(i + 1);
    }
  };

  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!text) return;
    e.preventDefault();
    const next = (digits.slice(0, i) + text).slice(0, length);
    commit(next);
    focusAt(Math.min(next.length, length - 1));
  };

  return (
    <div className={`ui-otp${error ? ' has-error' : ''} ${className}`.trim()} role="group" aria-label={label}>
      <div className="ui-otp-row">
        {Array.from({ length }, (_, i) => (
          <input
            key={i}
            id={i === 0 ? `${id}-0` : undefined}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="ui-otp-box"
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`${label} ${i + 1} 桁目`}
            maxLength={1}
            value={digits[i] ?? ''}
            disabled={disabled}
            autoFocus={autoFocus && i === 0}
            aria-invalid={!!error}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onPaste={(e) => onPaste(i, e)}
          />
        ))}
      </div>
      {error && (
        <div className="ui-otp-msg" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
