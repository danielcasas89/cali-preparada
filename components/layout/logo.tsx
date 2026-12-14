"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Ruta del logo oficial. Copie el archivo en public/alcaldia/logo-alcaldia.png */
export const LOGO_ALCALDIA_SRC = "/alcaldia/logo-alcaldia.png";

/**
 * Logo institucional de la Alcaldía de Santiago de Cali.
 * Usa el archivo oficial si existe; si no, muestra el nombre de la entidad en texto
 * (no se redibuja el escudo).
 */
export function AlcaldiaLogo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  const [fallback, setFallback] = useState(false);
  if (!fallback) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={LOGO_ALCALDIA_SRC}
        alt="Alcaldía de Santiago de Cali"
        onError={() => setFallback(true)}
        className={cn("h-10 w-auto object-contain", inverted && "rounded bg-white px-1.5 py-1", className)}
      />
    );
  }
  return (
    <span className={cn("flex flex-col justify-center leading-tight", className)}>
      <span className={cn("text-[10px] font-semibold uppercase tracking-[0.12em]", inverted ? "text-white/75" : "text-ink-muted")}>Alcaldía de</span>
      <span className={cn("text-[13px] font-extrabold", inverted ? "text-white" : "text-brand")}>Santiago de Cali</span>
    </span>
  );
}

/** Línea sísmica de las piezas de la campaña */
function LineaSismica({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 20" className={cn("shrink-0", className)} aria-hidden>
      <path d="M1 12h16l3-6 4 12 4-16 4 14 3-6h28" fill="none" stroke="#F2B233" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Marca de la campaña CALI PREPARADA, como en el chaleco y la lona: letras redondeadas blancas sobre azul */
export function MarcaCampana({ area, className }: { area?: string; className?: string }) {
  return (
    <span className={cn("flex w-full flex-col items-center gap-1.5", className)}>
      <span className="flex w-full items-center justify-between gap-2 rounded-2xl bg-brand px-4 py-2.5 text-white">
        <span className="font-campana leading-[0.95]">
          <span className="block text-[24px] font-bold tracking-[0.04em]">CALI</span>
          <span className="block text-[15px] font-semibold tracking-[0.08em]">PREPARADA</span>
        </span>
        <LineaSismica className="h-6 w-16" />
      </span>
      {area && <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">{area}</span>}
    </span>
  );
}

/** Marca compacta en una línea (barra superior y pantalla de carga) */
export function Logo({ className, name = "CALI PREPARADA" }: { className?: string; name?: string }) {
  return (
    <span className={cn("inline-flex h-9 items-center whitespace-nowrap rounded-full bg-brand px-3.5 font-campana text-[15px] font-bold uppercase tracking-[0.05em] text-white", className)}>
      {name}
    </span>
  );
}
