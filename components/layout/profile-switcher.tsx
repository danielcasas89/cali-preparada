"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, RotateCcw, UserRound } from "lucide-react";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import { cambiarSesion } from "@/lib/services/sistema";
import { resetDemoData } from "@/lib/services/bootstrap";
import { useFeedback } from "@/components/providers/feedback-provider";
import { cn, initials } from "@/lib/utils";
import { DEMO_CIUDADANO_ID } from "@/lib/data/seed";

const PRINCIPALES = ["admin_institucional"];

export function ProfileSwitcher({ dark = false, align = "right" }: { dark?: boolean; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const { sesion, usuario, rol, ciudadano } = useSesion();
  const { data: usuarios } = useCollection("usuarios");
  const { data: roles } = useCollection("roles");
  const { data: ciudadanos } = useCollection("ciudadanos");

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!sesion) return null;

  // La administración técnica no hace parte de esta demostración
  const activos = usuarios.filter((u) => u.activo && u.rolId !== "admin_tecnico");
  const rolNombre = (id: string) => roles.find((r) => r.id === id)?.nombre ?? id;
  const principales = PRINCIPALES.map((rid) => activos.find((u) => u.rolId === rid)).filter(Boolean) as typeof activos;
  const otros = activos.filter((u) => !principales.includes(u));

  const elegirCiudadano = async (ciudadanoId: string) => {
    await cambiarSesion({ ...sesion, tipo: "ciudadano", ciudadanoId });
    setOpen(false);
    router.push("/portal-ciudadano");
  };
  const elegirUsuario = async (id: string) => {
    await cambiarSesion({ ...sesion, tipo: "usuario", usuarioId: id });
    setOpen(false);
    router.push("/admin");
  };
  const restaurar = async () => {
    setOpen(false);
    const ok = await confirm({
      titulo: "Restaurar datos de demostración",
      mensaje: "Se eliminarán todos los cambios hechos en este navegador (registros, reportes, hogares, usuarios, configuración) y se cargarán de nuevo los datos iniciales.",
      confirmar: "Restaurar datos",
      peligro: true,
    });
    if (!ok) return;
    await resetDemoData();
    toast("exito", "Datos restaurados", "Se cargaron nuevamente los datos iniciales de demostración.");
  };

  const esCiudadano = sesion.tipo === "ciudadano";
  const nombreActual = esCiudadano ? (ciudadano ? `${ciudadano.nombres} ${ciudadano.apellidos}` : "") : usuario?.nombre ?? "Usuario";
  const perfilActual = esCiudadano ? (ciudadano ? "Ciudadano" : "Visitante sin cuenta") : rol?.nombre ?? "Sin rol";
  const ciudadanoDemo = ciudadano ?? ciudadanos.find((c) => c.id === DEMO_CIUDADANO_ID);

  const Item = ({ active, title, subtitle, onClick }: { active: boolean; title: string; subtitle: string; onClick: () => void }) => (
    <button onClick={onClick} className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-fog", active && "bg-brand-soft/60")}>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-[11px] font-bold text-brand">{initials(title)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-ink">{subtitle}</span>
        <span className="block truncate text-xs text-ink-muted">{title}</span>
      </span>
      {active && <Check className="size-4 text-guadua" />}
    </button>
  );

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "flex items-center gap-2.5 rounded-lg py-1.5 pl-1.5 pr-2.5 text-left transition-colors",
          dark ? "hover:bg-white/10" : "border border-line bg-white hover:bg-fog",
        )}
      >
        <span className={cn("grid size-8 place-items-center rounded-full text-[11px] font-bold", dark ? "bg-white/15 text-white" : "bg-brand text-white")}>
          {nombreActual ? initials(nombreActual) : <UserRound className="size-4" />}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className={cn("block max-w-[160px] truncate text-[13px] font-semibold", dark ? "text-white" : "text-ink")}>{nombreActual || "Visitante"}</span>
          <span className={cn("block max-w-[160px] truncate text-[11px]", dark ? "text-white/65" : "text-ink-muted")}>{perfilActual}</span>
        </span>
        <ChevronDown className={cn("size-4", dark ? "text-white/70" : "text-ink-muted")} />
      </button>

      {open && (
        <div role="menu" className={cn("absolute z-40 mt-2 w-[300px] animate-slide-up rounded-card border border-line bg-white p-2 shadow-pop", align === "right" ? "right-0" : "left-0")}>
          <p className="px-2.5 pb-1.5 pt-1 text-xs text-ink-muted">Cambiar perfil de demostración</p>
          <Item active={esCiudadano && !ciudadano} title="Portal público, sin cuenta" subtitle="Visitante" onClick={() => elegirCiudadano("")} />
          {ciudadanoDemo && (
            <Item active={esCiudadano && !!ciudadano} title={`${ciudadanoDemo.nombres} ${ciudadanoDemo.apellidos}`} subtitle="Ciudadano registrado" onClick={() => elegirCiudadano(ciudadanoDemo.id)} />
          )}
          {principales.map((u) => (
            <Item key={u.id} active={!esCiudadano && usuario?.id === u.id} title={u.nombre} subtitle={rolNombre(u.rolId)} onClick={() => elegirUsuario(u.id)} />
          ))}
          {otros.length > 0 && (
            <>
              <p className="mt-2 border-t border-line px-2.5 pb-1.5 pt-2.5 text-xs text-ink-muted">Otros roles del panel</p>
              {otros.map((u) => (
                <Item key={u.id} active={!esCiudadano && usuario?.id === u.id} title={u.nombre} subtitle={rolNombre(u.rolId)} onClick={() => elegirUsuario(u.id)} />
              ))}
            </>
          )}
          <div className="mt-2 border-t border-line pt-2">
            <button onClick={restaurar} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink-muted hover:bg-fog hover:text-ink">
              <RotateCcw className="size-4" /> Restaurar datos de demostración
            </button>
          </div>
          <p className="px-2.5 pb-1 pt-1.5 text-[11px] leading-snug text-ink-faint">Simulación de perfiles sin autenticación real.</p>
        </div>
      )}
    </div>
  );
}
