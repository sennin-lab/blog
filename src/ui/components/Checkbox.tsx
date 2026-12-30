import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode;
  description?: ReactNode;
  /** Shows the dash state, e.g. when some (not all) children are checked. */
  indeterminate?: boolean;
  className?: string;
}

/**
 * Checkbox with a label and optional description. Supports the indeterminate state.
 * Other props (checked, onChange, name, disabled, etc.) go to the native input.
 */
export function Checkbox({ label, description, indeterminate = false, className = '', ...rest }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={`ui-check${rest.disabled ? ' is-disabled' : ''} ${className}`.trim()}>
      <input ref={ref} type="checkbox" className="ui-check-input" {...rest} />
      <span className="ui-check-box" aria-hidden="true" />
      {(label || description) && (
        <span className="ui-check-text">
          {label && <span className="ui-check-label">{label}</span>}
          {description && <span className="ui-check-desc">{description}</span>}
        </span>
      )}
    </label>
  );
}

export interface CheckboxGroupOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  options: CheckboxGroupOption[];
  value: string[];
  onChange: (values: string[]) => void;
  /** Group heading, read by screen readers. */
  legend?: ReactNode;
  /** Adds a parent checkbox that selects or clears every enabled option. */
  selectAllLabel?: ReactNode;
  /** Replace the default checkbox for each option. */
  renderOption?: (option: CheckboxGroupOption, checked: boolean) => ReactNode;
  className?: string;
}

/**
 * Group of checkboxes that share one array value. With `selectAllLabel`, the parent box
 * shows the indeterminate state when only some options are selected.
 */
export function CheckboxGroup({
  options,
  value,
  onChange,
  legend,
  selectAllLabel,
  renderOption,
  className = '',
}: CheckboxGroupProps) {
  const enabled = options.filter((o) => !o.disabled).map((o) => o.value);
  const checkedEnabled = enabled.filter((v) => value.includes(v)).length;
  const allChecked = enabled.length > 0 && checkedEnabled === enabled.length;
  const someChecked = checkedEnabled > 0 && !allChecked;

  const toggle = (v: string) => {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };

  return (
    <fieldset className={`ui-checkgroup ${className}`.trim()}>
      {legend && <legend className="ui-checkgroup-legend">{legend}</legend>}
      {selectAllLabel && (
        <Checkbox
          label={selectAllLabel}
          checked={allChecked}
          indeterminate={someChecked}
          onChange={() => onChange(allChecked ? [] : enabled)}
          className="ui-checkgroup-all"
        />
      )}
      {options.map((o) => {
        const checked = value.includes(o.value);
        return (
          <div key={o.value} className="ui-checkgroup-item">
            {renderOption ? (
              <label className="ui-check">
                <input
                  type="checkbox"
                  className="ui-check-input"
                  checked={checked}
                  disabled={o.disabled}
                  onChange={() => toggle(o.value)}
                />
                {renderOption(o, checked)}
              </label>
            ) : (
              <Checkbox
                label={o.label}
                description={o.description}
                checked={checked}
                disabled={o.disabled}
                onChange={() => toggle(o.value)}
              />
            )}
          </div>
        );
      })}
    </fieldset>
  );
}
