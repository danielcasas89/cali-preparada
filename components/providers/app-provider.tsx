"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ensureSeeded } from "@/lib/services/bootstrap";
import { useConfiguracion } from "@/lib/hooks/use-data";
import { hexToRgbTriplet } from "@/lib/utils";
import { FeedbackProvider } from "./feedback-provider";
import { Logo } from "@/components/layout/logo";

/** Aplica el color institucional configurado como variables CSS */
function ThemeSync() {
  const config = useConfiguracion();
  useEffect(() => {
    const rgb = config?.colorInstitucional ? hexToRgbTriplet(config.colorInstitucional) : null;
    if (!rgb) return;
    const root = document.documentElement;
    const deep = rgb.map((v) => Math.round(v * 0.68));
    const soft = rgb.map((v) => Math.round(v + (255 - v) * 0.9));
    root.style.setProperty("--brand", rgb.join(" "));
    root.style.setProperty("--brand-deep", deep.join(" "));
    root.style.setProperty("--brand-soft", soft.join(" "));
  }, [config?.colorInstitucional]);
  return null;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureSeeded()
      .then(() => setReady(true))
      .catch((e: Error) => setError(e.message));
  }, []);

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center bg-fog">
        <div className="flex flex-col items-center gap-4 text-center">
          <Logo className="h-10" />
          <p className="text-sm text-ink-muted">{error ?? "Preparando el entorno de demostración…"}</p>
        </div>
      </div>
    );
  }

  return (
    <FeedbackProvider>
      <ThemeSync />
      {children}
    </FeedbackProvider>
  );
}
