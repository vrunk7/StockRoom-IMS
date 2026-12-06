import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

// Props: toast = { type: 'success' | 'error', message } | null, onClose = () => void
export default function Toast({ toast, onClose }) {
  // Auto-dismiss after 3.5s; the cleanup cancels the timer if the toast changes.
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === 'error';
  return (
    <div
      role="status"
      className={`fixed right-4 top-4 z-[60] flex max-w-sm items-start gap-3 border-l-4 bg-charcoal px-4 py-3 text-white shadow-lg print:hidden ${
        isError ? 'border-brick' : 'border-hazard'
      }`}
    >
      {isError ? (
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#ff8a75]" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-hazard" />
      )}
      <p className="text-sm font-medium">{toast.message}</p>
      <button onClick={onClose} aria-label="Dismiss message" className="text-white/60 hover:text-white">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
