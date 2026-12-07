"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Home, Megaphone, MoreHorizontal, Phone, ShieldCheck, Siren, TriangleAlert, Backpack, UserPlus, Users, X } from "lucide-react";
import { AlcaldiaLogo, BrandLockup, DemoBadge } from "@/components/layout/logo";
import { ProfileSwitcher } from "@/components/layout/profile-switcher";
import { useConfiguracion, useSesion } from "@/lib/hooks/use-data";
import { cambiarSesion } from "@/lib/services/sistema";
import { cn } from "@/lib/utils";

const PRINCIPAL = [
  { href: "/portal-ciudadano", label: "Inicio", icon: Home },
  { href: "/portal-ciudadano/plan", label: "Mi plan", icon: Users },
  { href: "/portal-ciudadano/kit", label: "Mi kit", icon: Backpack },
  { href: "/portal-ciudadano/reportes", label: "Reportar", icon: TriangleAlert },
];
const SECUNDARIO = [
  { href: "/portal-ciudadano/aprende", label: "Aprende", icon: BookOpen },
  { href: "/portal-ciudadano/comunicados", label: "Comunicados", icon: Megaphone },
  { href: "/portal-ciudadano/emergencias", label: "Emergencias", icon: Siren },
];
const EXTRA = [
  { href: "/portal-ciudadano/registro", label: "Registrarme", icon: UserPlus },
  { href: "/portal-ciudadano/privacidad", label: "Tratamiento de datos", icon: ShieldCheck },
];

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const config = useConfiguracion();
  const { sesion } = useSesion();
  const [more, setMore] = useState(false);

  // El portal es público: se navega con el perfil ciudadano de demostración
  useEffect(() => {
    if (sesion && sesion.tipo !== "ciudadano") cambiarSesion({ ...sesion, tipo: "ciudadano" });
  }, [sesion]);
  useEffect(() => setMore(false), [pathname]);

  const active = (href: string) => (href === "/portal-ciudadano" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link href="/portal-ciudadano" aria-label="Ir al inicio del portal">
            <BrandLockup name={config?.nombrePlataforma} compact />
          </Link>
          <DemoBadge className="hidden lg:inline-flex" />
          <div className="ml-auto flex items-center gap-2">
            <a href="tel:123" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-peligro px-3.5 text-[13px] font-bold text-white hover:bg-peligro/90">
              <Phone className="size-3.5" /> 123
            </a>
            <ProfileSwitcher />
          </div>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 px-4 md:flex" aria-label="Portal ciudadano">
          {[...PRINCIPAL, ...SECUNDARIO].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className={cn(
                "-mb-px flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium",
                active(l.href) ? "border-guadua text-brand" : "border-transparent text-ink-muted hover:text-ink",
              )}
            >
              <l.icon className="size-4" /> {l.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="border-b border-amber-200 bg-oro-soft lg:hidden">
        <p className="mx-auto max-w-6xl px-4 py-1.5 text-center text-[11px] font-semibold tracking-wide text-alerta">ENTORNO DE DEMOSTRACIÓN · DATOS FICTICIOS</p>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>

      <footer className="mx-auto hidden max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-6 text-xs text-ink-muted md:flex">
        <div className="flex items-center gap-4">
          <AlcaldiaLogo />
          <p className="max-w-md">Entorno de demostración con datos ficticios. Las alertas oficiales solo las emite la autoridad competente.</p>
        </div>
        <div className="flex gap-4">
          {EXTRA.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-ink hover:underline">{l.label}</Link>
          ))}
        </div>
      </footer>

      {/* Navegación inferior móvil */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Navegación principal">
        {PRINCIPAL.map((l) => (
          <Link key={l.href} href={l.href} className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium", active(l.href) ? "text-brand" : "text-ink-muted")}>
            <l.icon className={cn("size-5", active(l.href) && "text-guadua")} />
            {l.label}
          </Link>
        ))}
        <button onClick={() => setMore(true)} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-ink-muted">
          <MoreHorizontal className="size-5" /> Más
        </button>
      </nav>

      {more && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-brand-deep/45" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 animate-slide-up rounded-t-2xl bg-white p-4 pb-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">Más opciones</p>
              <button onClick={() => setMore(false)} className="rounded-lg p-1.5 text-ink-muted hover:bg-fog" aria-label="Cerrar">
                <X className="size-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[...SECUNDARIO, ...EXTRA].map((l) => (
                <Link key={l.href} href={l.href} className="flex items-center gap-3 rounded-card border border-line p-3.5 text-sm font-medium">
                  <l.icon className="size-5 text-brand" /> {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
