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

/** Símbolo del programa: techo que protege una línea sísmica que se estabiliza */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("shrink-0", className)} aria-hidden>
      <rect width="40" height="40" rx="10" fill={inverted ? "#FFFFFF" : "rgb(var(--brand))"} />
      <path d="M9 19.5 20 10l11 9.5" fill="none" stroke={inverted ? "rgb(var(--brand))" : "#FFFFFF"} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 28h5l2.2-4.6 3 8 2.6-6.4 1.7 3H32" fill="none" stroke="#F2B233" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Marca del programa CALI PREPARADA */
export function Logo({ className, inverted = false, name = "CALI PREPARADA" }: { className?: string; inverted?: boolean; name?: string }) {
  const [first, ...rest] = name.split(" ");
  return (
    <span className={cn("inline-flex h-9 items-center gap-2.5", className)}>
      <LogoMark className="h-full w-auto" inverted={inverted} />
      <span className={cn("text-[14px] tracking-[0.03em]", inverted ? "text-white" : "text-brand")}>
        <span className="font-extrabold">{first}</span>
        {rest.length > 0 && <span className="font-medium"> {rest.join(" ")}</span>}
      </span>
    </span>
  );
}

/** Logo de la Alcaldía + marca del programa, separados por una línea */
export function BrandLockup({ inverted = false, name, compact = false }: { inverted?: boolean; name?: string; compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <AlcaldiaLogo inverted={inverted} className={compact ? "hidden sm:flex" : undefined} />
      <span className={cn("h-8 w-px", inverted ? "bg-white/25" : "bg-line", compact && "hidden sm:block")} aria-hidden />
      <Logo inverted={inverted} name={name} className="h-8" />
    </span>
  );
}

export function DemoBadge({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-wide",
        dark ? "bg-white/10 text-amber-200 ring-1 ring-inset ring-white/15" : "bg-oro-soft text-alerta ring-1 ring-inset ring-amber-200",
        className,
      )}
      title="Todos los datos son ficticios."
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      ENTORNO DE DEMOSTRACIÓN
    </span>
  );
}
