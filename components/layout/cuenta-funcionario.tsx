"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { useSesion } from "@/lib/hooks/use-data";
import { cerrarSesionFuncionario } from "@/lib/services/sistema";
import { initials } from "@/lib/utils";

/** Cuenta del funcionario en la barra superior del panel, con cierre de sesión */
export function CuentaFuncionario() {
  const router = useRouter();
  const { usuario, rol } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cerrar = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setAbierto(false);
    document.addEventListener("mousedown", cerrar);
    return () => document.removeEventListener("mousedown", cerrar);
  }, []);

  if (!usuario) return null;

  const salir = async () => {
    await cerrarSesionFuncionario();
    router.replace("/ingreso-funcionarios");
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setAbierto((v) => !v)}
        className="flex items-center gap-2.5 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-3 text-left hover:bg-fog"
        aria-expanded={abierto}
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand text-xs font-bold text-white">{initials(usuario.nombre)}</span>
        <span className="hidden leading-tight sm:block">
          <span className="block max-w-[180px] truncate text-sm font-semibold">{usuario.nombre}</span>
          <span className="block max-w-[180px] truncate text-xs text-ink-muted">{rol?.nombre ?? usuario.cargo}</span>
        </span>
        <ChevronDown className="size-4 text-ink-muted" />
      </button>
      {abierto && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-card border border-line bg-white p-2 shadow-pop">
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold">{usuario.nombre}</p>
            <p className="truncate text-xs text-ink-muted">{usuario.email}</p>
          </div>
          <button onClick={salir} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-peligro hover:bg-peligro-soft">
            <LogOut className="size-4" /> Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
