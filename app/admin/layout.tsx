"use client";

import { usePathname } from "next/navigation";
import { BarChart3, Boxes, ClipboardList, FileText, GraduationCap, Home, LayoutDashboard, Map, Megaphone, MessageSquareWarning } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { AccessGate, ModuleGate } from "@/components/layout/access-gate";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import type { ModuloKey } from "@/types";

const NAV: (NavItem & { modulo: ModuloKey })[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, modulo: "dashboard" },
  { href: "/admin/hogares", label: "Caracterización", icon: Home, modulo: "hogares" },
  { href: "/admin/mapa", label: "Visor geográfico", icon: Map, modulo: "mapa" },
  { href: "/admin/reportes", label: "Reportes ciudadanos", icon: MessageSquareWarning, modulo: "reportes" },
  { href: "/admin/actividades", label: "Actividades", icon: GraduationCap, modulo: "actividades" },
  { href: "/admin/kits", label: "Kits físicos", icon: Boxes, modulo: "kits" },
  { href: "/admin/contenidos", label: "Contenidos", icon: FileText, modulo: "contenidos" },
  { href: "/admin/comunicaciones", label: "Comunicaciones", icon: Megaphone, modulo: "comunicaciones" },
  { href: "/admin/informes", label: "Informes", icon: BarChart3, modulo: "informes" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { cargando, esUsuario, puedeVer } = useSesion();
  const { data: reportes } = useCollection("reportes");
  const pendientes = reportes.filter((r) => r.estado === "recibido").length;

  const nav = NAV.filter((n) => puedeVer(n.modulo)).map((n) => (n.modulo === "reportes" ? { ...n, badge: pendientes } : n));
  const actual = [...NAV].reverse().find((n) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href)));
  const links = [{ href: "/portal-ciudadano", label: "Ver portal ciudadano" }];

  return (
    <AppShell area="Panel administrativo · Secretaría de Gestión del Riesgo" tone="dark" nav={nav} links={links}>
      {cargando ? null : !esUsuario ? (
        <AccessGate mensaje="El panel administrativo es para funcionarios del programa. Está navegando con el perfil ciudadano." />
      ) : (
        <ModuleGate permitido={!actual || puedeVer(actual.modulo)}>{children}</ModuleGate>
      )}
    </AppShell>
  );
}
