"use client";

import { useState } from "react";
import { Crosshair, MapPinCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PuntoGPS {
  lat: number;
  lng: number;
  precision: number;
}

/** Botón para tomar la ubicación del celular. Opcional: sin ella se usa el centro de la comuna. */
export function UbicacionGPS({ valor, onChange }: { valor?: PuntoGPS; onChange: (p?: PuntoGPS) => void }) {
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState("");

  const tomar = () => {
    if (!navigator.geolocation) return setError("Tu navegador no permite compartir la ubicación.");
    setError("");
    setBuscando(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBuscando(false);
        onChange({ lat: +pos.coords.latitude.toFixed(6), lng: +pos.coords.longitude.toFixed(6), precision: Math.round(pos.coords.accuracy) });
      },
      (e) => {
        setBuscando(false);
        setError(e.code === e.PERMISSION_DENIED ? "No diste permiso para usar tu ubicación. Puedes activarlo en la configuración del navegador." : "No pudimos obtener tu ubicación. Intenta de nuevo al aire libre.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  if (valor)
    return (
      <div className="flex items-center gap-3 rounded-xl border border-guadua/40 bg-guadua-soft px-3.5 py-3">
        <MapPinCheck className="size-5 shrink-0 text-guadua-dark" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-semibold text-guadua-dark">Ubicación agregada</p>
          <p className="text-xs text-ink-muted">Precisión aproximada: {valor.precision} m. Asegúrate de estar en el lugar del riesgo.</p>
        </div>
        <button type="button" onClick={() => onChange(undefined)} className="grid size-9 place-items-center rounded-lg text-ink-muted hover:bg-white" aria-label="Quitar ubicación">
          <X className="size-4" />
        </button>
      </div>
    );

  return (
    <div>
      <button
        type="button"
        onClick={tomar}
        disabled={buscando}
        className={cn("flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 bg-brand-soft/40 px-4 py-3 text-sm font-semibold text-brand hover:bg-brand-soft", buscando && "opacity-70")}
      >
        <Crosshair className={cn("size-5", buscando && "animate-spin")} />
        {buscando ? "Buscando tu ubicación…" : "Usar mi ubicación actual"}
      </button>
      <p className="mt-1.5 text-xs text-ink-muted">{error || "Opcional. Úsala si estás en el lugar del riesgo: ayuda al equipo a llegar más rápido."}</p>
    </div>
  );
}
