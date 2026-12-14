"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Boxes, ClipboardList, FileText, GraduationCap, Home, LayoutDashboard, Map, Megaphone, MessageSquareWarning } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { ModuleGate } from "@/components/layout/access-gate";
import { activarFuncionario } from "@/lib/services/sistema";
import { sincronizarPublicacionesPanel, sincronizarReportesPanel } from "@/lib/services/gestion";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import type { ModuloKey } from "@/types";

const NAV: (NavItem & { modulo: ModuloKey })[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, modulo: "dashboard" },
  { href: "/admin/reportes", label: "Reportes", icon: MessageSquareWarning, modulo: "reportes", grupo: "Atención" },
  { href: "/admin/mapa", label: "Visor geográfico", icon: Map, modulo: "mapa", grupo: "Atención" },
  { href: "/admin/hogares", label: "Caracterización", icon: Home, modulo: "hogares", grupo: "Territorio" },
  { href: "/admin/actividades", label: "Actividades", icon: GraduationCap, modulo: "actividades", grupo: "Territorio" },
  { href: "/admin/kits", label: "Kits físicos", icon: Boxes, modulo: "kits", grupo: "Territorio" },
  { href: "/admin/contenidos", label: "Contenidos", icon: FileText, modulo: "contenidos", grupo: "Comunicación" },
  { href: "/admin/comunicaciones", label: "Comunicaciones", icon: Megaphone, modulo: "comunicaciones", grupo: "Comunicación" },
  { href: "/admin/informes", label: "Informes", icon: BarChart3, modulo: "informes", grupo: "Análisis" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cargando, esUsuario, puedeVer } = useSesion();
  const [listo, setListo] = useState(false);

  // El servidor ya validó la cookie (middleware); aquí se carga la cuenta en la app
  useEffect(() => {
    let vivo = true;
    fetch("/api/funcionarios/sesion", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        await activarFuncionario(await r.json());
        if (vivo) setListo(true);
      })
      .catch(() => router.replace(`/ingreso-funcionarios?volver=${encodeURIComponent(pathname)}`));
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Reportes reales: al entrar y cada minuto
  useEffect(() => {
    if (!listo) return;
    sincronizarPublicacionesPanel();
    sincronizarReportesPanel();
    const t = setInterval(sincronizarReportesPanel, 60_000);
    return () => clearInterval(t);
  }, [listo]);
  const { data: reportes } = useCollection("reportes");
  const pendientes = reportes.filter((r) => r.estado === "recibido").length;

  const nav = NAV.filter((n) => puedeVer(n.modulo)).map((n) => (n.modulo === "reportes" ? { ...n, badge: pendientes } : n));
  const actual = [...NAV].reverse().find((n) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href)));
  const links = [{ href: "/portal-ciudadano", label: "Ver portal ciudadano" }];

  return (
    <AppShell
      area="Panel administrativo"
      entidad="Secretaría de Gestión del Riesgo"
      nav={nav}
      links={links}
      alerta={esUsuario && puedeVer("reportes") ? { href: "/admin/reportes", total: pendientes, label: "Reportes sin revisar" } : undefined}
    >
      {cargando || !listo || !esUsuario ? null : (
        <ModuleGate permitido={!actual || puedeVer(actual.modulo)}>{children}</ModuleGate>
      )}
    </AppShell>
  );
}
