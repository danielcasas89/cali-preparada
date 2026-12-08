"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Bell, ExternalLink, Menu, X } from "lucide-react";
import { AlcaldiaLogo, DemoBadge, LogoMark } from "./logo";
import { ProfileSwitcher } from "./profile-switcher";
import { useConfiguracion } from "@/lib/hooks/use-data";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: number;
  /** Grupo del menú lateral; los ítems consecutivos con el mismo grupo se muestran juntos */
  grupo?: string;
}

interface AppShellProps {
  /** Nombre del área (p. ej. «Panel administrativo») */
  area: string;
  /** Entidad responsable, debajo del nombre del área */
  entidad?: string;
  nav: NavItem[];
  links: { href: string; label: string }[];
  /** Pendientes que requieren atención (campana de la barra superior) */
  alerta?: { href: string; total: number; label: string };
  children: ReactNode;
}

export function AppShell({ area, entidad, nav, links, alerta, children }: AppShellProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const config = useConfiguracion();
  const root = nav[0]?.href;

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === root ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  // Agrupa los ítems consecutivos que comparten grupo
  const grupos = nav.reduce<{ titulo?: string; items: NavItem[] }[]>((acc, item) => {
    const last = acc[acc.length - 1];
    if (last && last.titulo === item.grupo) last.items.push(item);
    else acc.push({ titulo: item.grupo, items: [item] });
    return acc;
  }, []);

  const sidebar = (
    <div className="flex h-full flex-col border-r border-line bg-white px-4 py-5">
      <div className="relative flex flex-col items-center gap-3 border-b border-line pb-5">
        <button className="absolute -right-1 -top-1 rounded-lg p-1.5 text-ink-muted hover:bg-fog lg:hidden" onClick={() => setOpen(false)} aria-label="Cerrar menú">
          <X className="size-5" />
        </button>
        <Link href={root ?? "/"} aria-label="Ir al inicio" className="flex w-full flex-col items-center gap-3">
          <AlcaldiaLogo className="h-20" />
          <span className="flex w-full items-center gap-2.5 rounded-xl bg-brand-soft px-3 py-2">
            <LogoMark className="size-7" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold text-brand">{config?.nombrePlataforma ?? "Cali Preparada"}</span>
              <span className="block truncate text-xs font-medium text-ink-muted">{area}</span>
            </span>
          </span>
        </Link>
        {entidad && <p className="px-1 text-center text-[11px] leading-snug text-ink-faint">{entidad}</p>}
      </div>

      <nav className="mt-4 flex-1 space-y-4 overflow-y-auto" aria-label={area}>
        {grupos.map((g, i) => (
          <div key={i}>
            {g.titulo && <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">{g.titulo}</p>}
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-medium transition-colors",
                        active ? "bg-brand-soft font-bold text-brand" : "text-ink/80 hover:bg-fog hover:text-ink",
                      )}
                    >
                      <item.icon className="size-5 shrink-0" />
                      <span className="flex-1 truncate" title={item.label}>{item.label}</span>
                      {!!item.badge && <span className="tabular rounded-full bg-peligro px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">{item.badge}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-4 space-y-2">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft">
            {l.label} <ExternalLink className="size-4" />
          </Link>
        ))}
        <p className="px-1 text-[11px] leading-snug text-ink-faint">Entorno de demostración con datos ficticios.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-brand-deep/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-slide-up shadow-pop">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur lg:border-transparent lg:bg-fog/90">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <button className="rounded-lg p-2 text-ink-muted hover:bg-fog lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menú">
            <Menu className="size-5" />
          </button>
          <Link href={root ?? "/"} className="flex items-center gap-2.5 lg:hidden" aria-label="Ir al inicio">
            <AlcaldiaLogo className="h-11" />
            <span className="hidden h-8 w-px bg-line sm:block" aria-hidden />
            <span className="hidden text-sm font-extrabold text-brand sm:block">{area}</span>
          </Link>
          <DemoBadge className="hidden md:inline-flex" />
          <div className="ml-auto flex items-center gap-2">
            {alerta && (
              <Link
                href={alerta.href}
                className="relative grid size-10 place-items-center rounded-xl border border-line bg-white text-ink/80 hover:text-ink"
                aria-label={`${alerta.label}: ${alerta.total}`}
                title={`${alerta.total} ${alerta.label.toLowerCase()}`}
              >
                <Bell className="size-5" />
                {alerta.total > 0 && (
                  <span className="tabular absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full border-2 border-white bg-peligro px-1 text-[10px] font-bold leading-4 text-white">{alerta.total}</span>
                )}
              </Link>
            )}
            <ProfileSwitcher />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
