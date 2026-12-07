"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, XCircle, Info } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ToastTipo = "exito" | "error" | "info";
interface Toast {
  id: number;
  tipo: ToastTipo;
  titulo: string;
  detalle?: string;
}
interface ConfirmOptions {
  titulo: string;
  mensaje: ReactNode;
  confirmar?: string;
  peligro?: boolean;
}

interface FeedbackCtx {
  toast: (tipo: ToastTipo, titulo: string, detalle?: string) => void;
  confirm: (o: ConfirmOptions) => Promise<boolean>;
}

const Ctx = createContext<FeedbackCtx | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<(v: boolean) => void>(undefined);
  const counter = useRef(0);

  const toast = useCallback((tipo: ToastTipo, titulo: string, detalle?: string) => {
    const id = ++counter.current;
    setToasts((t) => [...t, { id, tipo, titulo, detalle }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tipo === "error" ? 6000 : 3800);
  }, []);

  const confirm = useCallback((o: ConfirmOptions) => {
    setConfirmState(o);
    return new Promise<boolean>((res) => (resolver.current = res));
  }, []);

  const close = (v: boolean) => {
    resolver.current?.(v);
    setConfirmState(null);
  };

  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end" aria-live="polite">
        {toasts.map((t) => {
          const Icon = t.tipo === "exito" ? CheckCircle2 : t.tipo === "error" ? XCircle : Info;
          return (
            <div key={t.id} className="pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-card border border-line bg-white p-4 shadow-pop">
              <Icon className={cn("mt-0.5 size-5 shrink-0", t.tipo === "exito" ? "text-guadua" : t.tipo === "error" ? "text-peligro" : "text-brand")} />
              <div className="min-w-0 text-sm">
                <p className="font-semibold">{t.titulo}</p>
                {t.detalle && <p className="mt-0.5 text-ink-muted">{t.detalle}</p>}
              </div>
            </div>
          );
        })}
      </div>
      <Modal
        open={!!confirmState}
        onClose={() => close(false)}
        title={confirmState?.titulo}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => close(false)}>Cancelar</Button>
            <Button variant={confirmState?.peligro ? "danger" : "primary"} onClick={() => close(true)}>
              {confirmState?.confirmar ?? "Confirmar"}
            </Button>
          </>
        }
      >
        <div className="text-sm text-ink-muted">{confirmState?.mensaje}</div>
      </Modal>
    </Ctx.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFeedback debe usarse dentro de FeedbackProvider");
  return ctx;
}
