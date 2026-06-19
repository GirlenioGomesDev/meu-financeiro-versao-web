'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';

type ToastKind = 'success' | 'error';
interface ToastItem { id: number; text: string; kind: ToastKind }

const ToastContext = createContext<(text: string, kind?: ToastKind) => void>(() => undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback((text: string, kind: ToastKind = 'success') => {
    const id = Date.now();
    setItems((current) => [...current, { id, text, kind }]);
    window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed right-4 top-4 z-[100] space-y-2" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className="flex min-w-72 items-center gap-3 rounded-xl border bg-white p-3 shadow-card">
            {item.kind === 'success' ? <CheckCircle2 className="text-primary" /> : <XCircle className="text-danger" />}
            <span className="flex-1 text-sm">{item.text}</span>
            <button aria-label="Fechar aviso" onClick={() => setItems((current) => current.filter(({ id }) => id !== item.id))}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
