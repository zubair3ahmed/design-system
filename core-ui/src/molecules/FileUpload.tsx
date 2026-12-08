import { useId, useState, type DragEvent, type ReactNode } from 'react';
import { ProgressBar } from '../atoms/ProgressBar';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface UploadItem {
  id: string;
  name: string;
  size: number;
  /** 0-100 while uploading. */
  progress?: number;
  error?: string;
}

export interface FileUploadProps {
  label: ReactNode;
  /** For example "PNG or CSV, up to 5 MB". */
  hint?: ReactNode;
  accept?: string;
  multiple?: boolean;
  /** Bytes. Larger files are reported through onReject and not returned. */
  maxSize?: number;
  disabled?: boolean;
  /** Your upload list. The component does not upload anything itself. */
  items?: UploadItem[];
  onFiles: (files: File[]) => void;
  onReject?: (files: File[], reason: string) => void;
  onRemove?: (id: string) => void;
}

export const formatBytes = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Same rules as the input's accept attribute, which drag and drop ignores. */
export function matchesAccept(file: { name: string; type: string }, accept?: string) {
  if (!accept) return true;
  return accept.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean).some((rule) =>
    rule.startsWith('.') ? file.name.toLowerCase().endsWith(rule) : rule.endsWith('/*') ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule,
  );
}

export function FileUpload({ label, hint, accept, multiple, maxSize, disabled, items = [], onFiles, onReject, onRemove }: FileUploadProps) {
  const id = useId();
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState('');

  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const files = Array.from(list).slice(0, multiple ? undefined : 1);
    const wrongType = files.filter((f) => !matchesAccept(f, accept));
    const tooBig = files.filter((f) => maxSize !== undefined && f.size > maxSize && !wrongType.includes(f));
    const good = files.filter((f) => !wrongType.includes(f) && !tooBig.includes(f));
    const messages = [
      wrongType.length && `${wrongType.map((f) => f.name).join(', ')}: this file type is not accepted.`,
      tooBig.length && `${tooBig.map((f) => f.name).join(', ')}: larger than ${formatBytes(maxSize!)}.`,
    ].filter(Boolean);
    setProblem(messages.join(' '));
    if (wrongType.length) onReject?.(wrongType, 'type');
    if (tooBig.length) onReject?.(tooBig, 'size');
    if (good.length) onFiles(good);
  };
  const drag = (event: DragEvent, inside: boolean) => {
    event.preventDefault();
    setOver(inside && !disabled);
  };

  return (
    <div className="cui-upload">
      <label
        className={cx('cui-upload__zone', over && 'cui-upload__zone--over', disabled && 'cui-upload__zone--disabled')}
        onDragEnter={(e) => drag(e, true)}
        onDragOver={(e) => drag(e, true)}
        onDragLeave={(e) => drag(e, false)}
        onDrop={(e) => {
          drag(e, false);
          take(e.dataTransfer.files);
        }}
      >
        <input
          className="cui-upload__input"
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-labelledby={`${id}-label`}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => {
            take(e.target.files);
            e.target.value = ''; // so the same file can be chosen again
          }}
        />
        <Icon name="plus" size={20} />
        <span className="cui-upload__label" id={`${id}-label`}>{label}</span>
        <span className="cui-upload__action">Choose {multiple ? 'files' : 'a file'} or drop {multiple ? 'them' : 'it'} here</span>
        {hint && <span className="cui-upload__hint" id={`${id}-hint`}>{hint}</span>}
      </label>
      <p className="cui-upload__problem" role="alert">{problem}</p>
      {items.length > 0 && (
        <ul className="cui-upload__list">
          {items.map((item) => (
            <li key={item.id} className="cui-upload__item">
              <div className="cui-upload__file">
                <span className="cui-upload__name">{item.name}</span>
                <span className="cui-upload__meta">{formatBytes(item.size)}</span>
                {item.error && <span className="cui-upload__error">{item.error}</span>}
                {item.progress !== undefined && item.progress < 100 && !item.error && <ProgressBar value={item.progress} label={`Uploading ${item.name}`} />}
              </div>
              {onRemove && (
                <button type="button" className="cui-upload__remove" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}>
                  <Icon name="trash" size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
