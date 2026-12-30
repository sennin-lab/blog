import type { ReactNode } from 'react';

export interface CardValue {
  /** Digits only, e.g. "4242424242424242". Formatting is added for display. */
  number: string;
  /** "MMYY" digits, e.g. "1229". */
  expiry: string;
  cvc: string;
  name?: string;
}

export type CardErrors = Partial<Record<'number' | 'expiry' | 'cvc' | 'name', string>>;

export interface CardInputProps {
  value: CardValue;
  onChange: (value: CardValue) => void;
  /** Error text per field, usually from validateCard(). */
  errors?: CardErrors;
  /** Show a cardholder name field. Default: true. */
  showName?: boolean;
  /** Length of the security code. Default: 3. */
  cvcLength?: 3 | 4;
  labels?: { number?: ReactNode; expiry?: ReactNode; cvc?: ReactNode; name?: ReactNode };
  className?: string;
}

/** Luhn checksum for a card number given as digits. */
export function luhnValid(digits: string): boolean {
  if (!/^\d{12,19}$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Checks a CardValue and returns the messages to show. `now` is injectable for tests. */
export function validateCard(value: CardValue, options: { cvcLength?: 3 | 4; showName?: boolean; now?: Date } = {}): CardErrors {
  const errors: CardErrors = {};
  const { cvcLength = 3, showName = true, now = new Date() } = options;

  if (!luhnValid(value.number)) errors.number = 'カード番号を正しく入力してください';

  if (!/^\d{4}$/.test(value.expiry)) {
    errors.expiry = 'MM/YY の形式で入力してください';
  } else {
    const month = Number(value.expiry.slice(0, 2));
    const year = 2000 + Number(value.expiry.slice(2, 4));
    if (month < 1 || month > 12) {
      errors.expiry = '月は 01〜12 で入力してください';
    } else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      errors.expiry = '有効期限が過ぎています';
    }
  }

  if (!new RegExp(`^\\d{${cvcLength}}$`).test(value.cvc)) errors.cvc = `セキュリティコードは ${cvcLength} 桁で入力してください`;
  if (showName && !value.name?.trim()) errors.name = 'カード名義を入力してください';
  return errors;
}

const formatNumber = (digits: string) => digits.replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExpiry = (digits: string) => (digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits);

/**
 * Card form: card number (grouped by 4), expiry (MM / YY), security code, and cardholder name.
 * It is controlled and formats the digits as the user types. Pass `errors` from validateCard() to show messages.
 * Use `autoComplete` values so the browser can fill it in.
 */
export function CardInput({
  value,
  onChange,
  errors = {},
  showName = true,
  cvcLength = 3,
  labels = {},
  className = '',
}: CardInputProps) {
  const set = (patch: Partial<CardValue>) => onChange({ ...value, ...patch });

  const field = (key: 'number' | 'expiry' | 'cvc' | 'name', label: ReactNode, input: ReactNode) => (
    <div className={`ui-card-field${errors[key] ? ' has-error' : ''}`}>
      <label className="ui-card-label">{label}</label>
      {input}
      {errors[key] && <span className="ui-card-msg">{errors[key]}</span>}
    </div>
  );

  return (
    <div className={`ui-card ${className}`.trim()}>
      {field(
        'number',
        labels.number ?? 'カード番号',
        <input
          className="ui-card-input"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="0000 0000 0000 0000"
          value={formatNumber(value.number)}
          aria-invalid={!!errors.number}
          onChange={(e) => set({ number: e.target.value.replace(/\D/g, '').slice(0, 19) })}
        />,
      )}
      <div className="ui-card-row">
        {field(
          'expiry',
          labels.expiry ?? '有効期限',
          <input
            className="ui-card-input"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM / YY"
            value={formatExpiry(value.expiry)}
            aria-invalid={!!errors.expiry}
            onChange={(e) => set({ expiry: e.target.value.replace(/\D/g, '').slice(0, 4) })}
          />,
        )}
        {field(
          'cvc',
          labels.cvc ?? 'セキュリティコード',
          <input
            className="ui-card-input"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder={'0'.repeat(cvcLength)}
            value={value.cvc}
            aria-invalid={!!errors.cvc}
            onChange={(e) => set({ cvc: e.target.value.replace(/\D/g, '').slice(0, cvcLength) })}
          />,
        )}
      </div>
      {showName &&
        field(
          'name',
          labels.name ?? 'カード名義',
          <input
            className="ui-card-input"
            autoComplete="cc-name"
            placeholder="TARO YAMADA"
            value={value.name ?? ''}
            aria-invalid={!!errors.name}
            onChange={(e) => set({ name: e.target.value })}
          />,
        )}
    </div>
  );
}
