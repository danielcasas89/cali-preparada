"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, User } from "lucide-react";
import { useSesion } from "@/lib/hooks/use-data";
import { cerrarSesionCiudadano } from "@/lib/services/ciudadania";
import { initials } from "@/lib/utils";

/** Cuenta del ciudadano en la barra superior del portal, con cierre de sesión */
export function CuentaCiudadano() {
  const router = useRouter();
  const { ciudadano } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cerrar = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setAbierto(false);
    document.addEventListener("mousedown", cerrar);
    return () => document.removeEventListener("mousedown", cerrar);
  }, []);

  if (!ciudadano) return null;
  const nombre = `${ciudadano.nombres} ${ciudadano.apellidos}`;

  const salir = async () => {
    setAbierto(false);
    await cerrarSesionCiudadano();
    router.push("/portal-ciudadano");
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setAbierto((v) => !v)}
        className="flex items-center gap-2 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-2.5 text-left hover:bg-fog"
        aria-expanded={abierto}
        aria-label="Mi cuenta"
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand text-xs font-bold text-white">{initials(nombre)}</span>
        <span className="hidden max-w-[160px] truncate text-sm font-semibold sm:block">{ciudadano.nombres}</span>
        <ChevronDown className="size-4 text-ink-muted" />
      </button>
      {abierto && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-card border border-line bg-white p-2 shadow-pop">
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold">{nombre}</p>
            <p className="truncate text-xs text-ink-muted">{ciudadano.email}</p>
          </div>
          <Link href="/portal-ciudadano" onClick={() => setAbierto(false)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-fog">
            <User className="size-4 text-ink-muted" /> Mi inicio
          </Link>
          <button onClick={salir} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-peligro hover:bg-peligro-soft">
            <LogOut className="size-4" /> Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
