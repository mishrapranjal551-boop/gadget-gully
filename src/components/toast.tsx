"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

type Toast = { id: number; text: string; bad?: boolean; cart?: boolean };
const Context = createContext<(toast: Omit<Toast, "id">) => void>(() => {});
export const useToast = () => useContext(Context);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null), next = useRef(0);
  const show = useCallback((t: Omit<Toast, "id">) => setToast({ ...t, id: ++next.current }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.bad ? 7000 : 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <Context value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 top-(--below-header) z-50 flex justify-center sm:justify-end sm:inset-x-6">
        {toast && <div key={toast.id} data-testid="toast" className="pointer-events-auto flex animate-toast max-w-sm items-center gap-3 rounded-2xl border border-accent bg-panel py-2.5 pr-2 pl-4 shadow-lift">
          <span className={toast.bad ? "text-bad" : "text-ok"}><Icon name={toast.bad ? "close" : "check"} /></span>
          <p className="font-medium">{toast.text}</p>
          {toast.cart && <Link href="/cart" className="link text-sm" onClick={() => setToast(null)}>View cart</Link>}
          <button className="grid size-9 place-items-center rounded-lg text-soft hover:bg-mist" aria-label="Close message" onClick={() => setToast(null)}><Icon name="close" className="size-4" /></button>
        </div>}
      </div>
    </Context>
  );
}
