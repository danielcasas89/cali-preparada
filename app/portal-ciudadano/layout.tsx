"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, BookOpen, Home, Megaphone, MoreHorizontal, Phone, Plus, ShieldCheck, Siren, TriangleAlert, Backpack, UserPlus, Users, X } from "lucide-react";
import { AlcaldiaLogo, DemoBadge, Logo, LogoMark } from "@/components/layout/logo";
import { ProfileSwitcher } from "@/components/layout/profile-switcher";
import { useCollection, useConfiguracion, useSesion } from "@/lib/hooks/use-data";
import { cambiarSesion } from "@/lib/services/sistema";
import { comunicadosRecientes } from "@/lib/services/portal-helpers";
import { cn } from "@/lib/utils";

const BASE = "/portal-ciudadano";

type NavItem = { href: string; label: string; icon: typeof Home; badge?: number };

const EXTRA = [
  { href: `${BASE}/registro`, label: "Registrarme", icon: UserPlus },
  { href: `${BASE}/privacidad`, label: "Tratamiento de datos", icon: ShieldCheck },
];

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const config = useConfiguracion();
  const { sesion, ciudadano } = useSesion();
  const { data: comunicados } = useCollection("comunicados");
  const [more, setMore] = useState(false);

  // El portal es público: se navega con el perfil ciudadano de demostración
  useEffect(() => {
    if (sesion && sesion.tipo !== "ciudadano") cambiarSesion({ ...sesion, tipo: "ciudadano" });
  }, [sesion]);
  useEffect(() => setMore(false), [pathname]);

  const nuevos = comunicadosRecientes(comunicados, ciudadano?.comunaId).length;
  const active = (href: string) => (href === BASE ? pathname === href : pathname.startsWith(href));
  const preparateActivo = active(`${BASE}/plan`) || active(`${BASE}/kit`);

  const grupos: { titulo?: string; items: NavItem[] }[] = [
    { items: [{ href: BASE, label: "Inicio", icon: Home }] },
    {
      titulo: "Mi hogar",
      items: [
        { href: `${BASE}/plan`, label: "Mi plan familiar", icon: Users },
        { href: `${BASE}/kit`, label: "Mi kit de emergencia", icon: Backpack },
      ],
    },
    {
      titulo: "Participa",
      items: [
        { href: `${BASE}/reportes`, label: "Reportar un riesgo", icon: TriangleAlert },
        { href: `${BASE}/comunicados`, label: "Comunicados", icon: Megaphone, badge: nuevos },
        { href: `${BASE}/aprende`, label: "Aprende", icon: BookOpen },
        { href: `${BASE}/emergencias`, label: "Directorio", icon: Siren },
      ],
    },
  ];

  return (
    <div className="min-h-dvh pb-24 lg:pb-0 lg:pl-64">
      {/* Menú lateral (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white px-4 py-5 lg:flex">
        <Link href={BASE} className="flex flex-col items-center gap-3 border-b border-line pb-5" aria-label="Ir al inicio del portal">
          <AlcaldiaLogo className="h-20" />
          <span className="flex w-full items-center gap-2.5 rounded-xl bg-brand-soft px-3 py-2">
            <LogoMark className="size-7" />
            <span className="leading-tight">
              <span className="block text-sm font-extrabold text-brand">{config?.nombrePlataforma ?? "Cali Preparada"}</span>
              <span className="block text-xs font-medium text-ink-muted">Portal ciudadano</span>
            </span>
          </span>
        </Link>

        <nav className="mt-4 flex-1 space-y-4 overflow-y-auto" aria-label="Portal ciudadano">
          {grupos.map((g, i) => (
            <div key={i}>
              {g.titulo && <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">{g.titulo}</p>}
              <ul className="space-y-0.5">
                {g.items.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active(l.href) ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors",
                        active(l.href) ? "bg-brand-soft font-bold text-brand" : "text-ink/80 hover:bg-fog hover:text-ink",
                      )}
                    >
                      <l.icon className="size-5 shrink-0" />
                      <span className="flex-1">{l.label}</span>
                      {!!l.badge && <span className="rounded-full bg-peligro px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">{l.badge}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <a href="tel:123" className="mt-4 flex items-center gap-3 rounded-2xl bg-peligro px-4 py-3.5 text-white transition-colors hover:bg-peligro/90">
          <Phone className="size-6 shrink-0" />
          <span className="leading-tight">
            <span className="block text-xs text-white/85">Emergencia ahora</span>
            <span className="block text-xl font-extrabold">Llamar 123</span>
          </span>
        </a>
      </aside>

      {/* Barra superior */}
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur lg:border-transparent lg:bg-fog/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:gap-3 lg:px-8">
          <Link href={BASE} className="flex items-center gap-2.5 lg:hidden" aria-label="Ir al inicio del portal">
            <AlcaldiaLogo className="h-11" />
            <span className="h-8 w-px bg-line" aria-hidden />
            <Logo name={config?.nombrePlataforma} className="h-8 [&>span:last-child]:hidden min-[400px]:[&>span:last-child]:inline" />
          </Link>
          <DemoBadge className="hidden xl:inline-flex" />
          <div className="ml-auto flex items-center gap-2">
            <a href="tel:123" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-peligro px-3.5 text-[13px] font-bold text-white hover:bg-peligro/90 lg:hidden">
              <Phone className="size-3.5" /> 123
            </a>
            <Link
              href={`${BASE}/comunicados`}
              className="relative hidden size-10 place-items-center rounded-xl border border-line bg-white text-ink/80 hover:text-ink sm:grid"
              aria-label={nuevos ? `Comunicados, ${nuevos} nuevos` : "Comunicados"}
            >
              <Bell className="size-5" />
              {!!nuevos && <span className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-white bg-peligro" />}
            </Link>
            <ProfileSwitcher />
          </div>
        </div>
      </header>

      <div className="border-b border-amber-200 bg-oro-soft xl:hidden">
        <p className="mx-auto max-w-6xl px-4 py-1.5 text-center text-[11px] font-semibold tracking-wide text-alerta">ENTORNO DE DEMOSTRACIÓN · DATOS FICTICIOS</p>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 lg:px-8">{children}</main>

      <footer className="mx-auto hidden max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-6 text-xs text-ink-muted md:flex lg:px-8">
        <p className="max-w-md">Entorno de demostración con datos ficticios. Las alertas oficiales solo las emite la autoridad competente.</p>
        <div className="flex gap-4">
          {EXTRA.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-ink hover:underline">{l.label}</Link>
          ))}
        </div>
      </footer>

      {/* Navegación inferior (celular y tableta) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navegación principal">
        <TabLink href={BASE} label="Inicio" icon={Home} on={active(BASE)} />
        <TabLink href={`${BASE}/plan`} label="Prepárate" icon={ShieldCheck} on={preparateActivo} />
        <Link href={`${BASE}/reportes`} className="flex flex-col items-center gap-1 pb-2 text-[11px] font-bold text-peligro" aria-current={active(`${BASE}/reportes`) ? "page" : undefined}>
          <span className="-mt-6 grid size-14 place-items-center rounded-full border-4 border-white bg-peligro text-white shadow-[0_6px_16px_rgba(200,33,26,0.35)]">
            <Plus className="size-6" />
          </span>
          Reportar
        </Link>
        <TabLink href={`${BASE}/aprende`} label="Aprende" icon={BookOpen} on={active(`${BASE}/aprende`)} />
        <button onClick={() => setMore(true)} className="relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-ink-muted">
          <MoreHorizontal className="size-5" /> Más
          {!!nuevos && <span className="absolute right-[calc(50%-14px)] top-2 size-2.5 rounded-full border-2 border-white bg-peligro" />}
        </button>
      </nav>

      {more && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-brand-deep/45" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 animate-slide-up rounded-t-2xl bg-white p-4 pb-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">Más opciones</p>
              <button onClick={() => setMore(false)} className="rounded-lg p-1.5 text-ink-muted hover:bg-fog" aria-label="Cerrar">
                <X className="size-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: `${BASE}/comunicados`, label: "Comunicados", icon: Megaphone, badge: nuevos },
                { href: `${BASE}/emergencias`, label: "Directorio", icon: Siren, badge: 0 },
                ...EXTRA.map((e) => ({ ...e, badge: 0 })),
              ].map((l) => (
                <Link key={l.href} href={l.href} className="flex items-center gap-3 rounded-card border border-line p-3.5 text-sm font-medium">
                  <l.icon className="size-5 text-brand" /> <span className="flex-1">{l.label}</span>
                  {!!l.badge && <span className="rounded-full bg-peligro px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">{l.badge}</span>}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabLink({ href, label, icon: Icon, on }: { href: string; label: string; icon: typeof Home; on: boolean }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined} className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px]", on ? "font-bold text-brand" : "font-medium text-ink-muted")}>
      <Icon className="size-5" />
      {label}
    </Link>
  );
}
