export type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

/** Toggle switch with a spring thumb that stretches while pressed. */
export function Switch({ checked, onChange, label, disabled = false, className = '' }: SwitchProps) {
  return (
    <label className={`ui-switch ${checked ? 'on' : ''} ${disabled ? 'disabled' : ''} ${className}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="ui-switch-track">
        <span className="ui-switch-thumb" />
      </span>
      {label && <span className="ui-switch-label">{label}</span>}
    </label>
  );
}
