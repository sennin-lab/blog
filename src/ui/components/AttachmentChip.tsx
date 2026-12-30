import type { ReactNode } from 'react';

export type AttachmentStatus = 'uploading' | 'done' | 'error';

export interface AttachmentChipProps {
  name: string;
  /** File size in bytes. Shown as KB / MB when given. */
  size?: number;
  status?: AttachmentStatus;
  /** Upload progress from 0 to 100. Only used while `status` is 'uploading'. */
  progress?: number;
  /** Message shown when `status` is 'error'. */
  errorText?: ReactNode;
  /** Icon before the name. Defaults to a generic file icon. */
  icon?: ReactNode;
  /** Called when the × button is pressed. The button is hidden when this is omitted. */
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * File attachment shown above the composer. Displays upload progress, an error state, and a remove button.
 * Put several in a flex-wrap row.
 */
export function AttachmentChip({
  name,
  size,
  status = 'done',
  progress = 0,
  errorText,
  icon,
  onRemove,
  removeLabel = '添付を削除',
  className = '',
}: AttachmentChipProps) {
  const pct = Math.max(0, Math.min(100, progress));
  const meta = status === 'error' ? errorText ?? 'アップロードに失敗しました' : status === 'uploading' ? `${Math.round(pct)}%` : size != null ? formatBytes(size) : '';

  return (
    <div
      className={`ui-attach is-${status} ${className}`.trim()}
      role="group"
      aria-label={`添付ファイル ${name}`}
    >
      {status === 'uploading' && <span className="ui-attach-bar" style={{ width: `${pct}%` }} aria-hidden="true" />}
      <span className="ui-attach-icon" aria-hidden="true">
        {icon ?? (
          <svg viewBox="0 0 24 24">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />
          </svg>
        )}
      </span>
      <span className="ui-attach-text">
        <span className="ui-attach-name" title={name}>{name}</span>
        {meta && <span className="ui-attach-meta">{meta}</span>}
      </span>
      {onRemove && (
        <button type="button" className="ui-attach-x" aria-label={removeLabel} onClick={onRemove}>
          ×
        </button>
      )}
    </div>
  );
}
