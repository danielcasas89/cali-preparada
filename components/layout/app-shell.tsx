"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { AlcaldiaLogo, Logo, DemoBadge } from "./logo";
import { ProfileSwitcher } from "./profile-switcher";
import { useConfiguracion } from "@/lib/hooks/use-data";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: number;
}

interface AppShellProps {
  area: string;
  nav: NavItem[];
  tone: "dark" | "light";
  links: { href: string; label: string }[];
  children: ReactNode;
}

export function AppShell({ area, nav, tone, links, children }: AppShellProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const config = useConfiguracion();
  const dark = tone === "dark";
  const root = nav[0]?.href;

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === root ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const sidebar = (
    <div className={cn("flex h-full flex-col", dark ? "bg-brand-deep text-white" : "border-r border-line bg-white")}>
      <div className="flex h-16 items-center justify-between px-5">
        <Link href={root ?? "/"} aria-label="Ir al inicio">
          <Logo inverted={dark} name={config?.nombrePlataforma} className="h-8" />
        </Link>
        <button className={cn("rounded-lg p-1.5 lg:hidden", dark ? "text-white/70 hover:bg-white/10" : "text-ink-muted hover:bg-fog")} onClick={() => setOpen(false)} aria-label="Cerrar menú">
          <X className="size-5" />
        </button>
      </div>
      <p className={cn("px-5 pb-3 pt-1 text-xs", dark ? "text-white/55" : "text-ink-muted")}>{area}</p>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label={area}>
        {nav.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                dark
                  ? active
                    ? "bg-white/12 text-white shadow-[inset_3px_0_0_#3FBF83]"
                    : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                  : active
                    ? "bg-brand-soft text-brand"
                    : "text-ink-muted hover:bg-fog hover:text-ink",
              )}
            >
              <item.icon className="size-[18px] shrink-0" />
              <span className="flex-1 truncate" title={item.label}>{item.label}</span>
              {!!item.badge && (
                <span className={cn("tabular rounded-full px-1.5 text-[11px] font-semibold", dark ? "bg-amber-300/20 text-amber-200" : "bg-alerta-soft text-alerta")}>{item.badge}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className={cn("border-t px-5 py-4 text-[11px] leading-snug", dark ? "border-white/10 text-white/50" : "border-line text-ink-faint")}>
        Entorno de demostración con datos ficticios.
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
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
        <button className="rounded-lg p-2 text-ink-muted hover:bg-fog lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menú">
          <Menu className="size-5" />
        </button>
        <AlcaldiaLogo className="hidden sm:flex" />
        <DemoBadge className="hidden md:inline-flex" />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hidden rounded-lg px-3 py-2 text-[13px] font-medium text-ink-muted hover:bg-fog hover:text-ink md:block">
              {l.label}
            </Link>
          ))}
          <ProfileSwitcher />
        </div>
      </header>
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
