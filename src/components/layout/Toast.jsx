import { Check } from 'lucide-react';
import { useUI } from '../../contexts/UIContext.jsx';

export default function Toast() {
  const { toast, dismissToast } = useUI();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 top-[4.5rem] z-40 flex justify-center lg:top-auto lg:bottom-6">
      {toast && (
        <div key={toast.id} className="page-enter on-dark pointer-events-auto flex max-w-md items-center gap-3 rounded-sm bg-ink py-1.5 pr-2 pl-4 text-sm text-ivory">
          <Check size={17} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 py-2">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="min-h-10 shrink-0 px-2 font-bold underline underline-offset-4"
              onClick={() => {
                dismissToast();
                toast.action.run();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
