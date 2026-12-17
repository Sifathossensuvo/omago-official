import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
export default function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
      {toasts.map((x) => (
        <div key={x.id} className="animate-pop pointer-events-auto flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-bg shadow-lift">
          {x.type === 'error' ? <AlertCircle size={16} className="text-sale" /> : <CheckCircle2 size={16} className="text-ok" />}{x.msg}
        </div>
      ))}
    </div>
  );
}
