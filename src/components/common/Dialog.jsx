import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';

/** Built on the native <dialog>: focus trapping, Escape and focus return come from the browser. */
export default function Dialog({ open, onClose, side = 'modal', label, children, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`panel panel-${side} ${className}`}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </dialog>
  );
}

export function DialogHeader({ title, onClose }) {
  const { t } = usePrefs();
  return (
    <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line py-3 pr-3 pl-5">
      <h2 className="display-md">{title}</h2>
      <button type="button" className="icon-btn" onClick={onClose} aria-label={t('common.close')}>
        <X size={22} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}
