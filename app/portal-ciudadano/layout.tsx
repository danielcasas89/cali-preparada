"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Backpack, Bell, BookOpen, Briefcase, ChevronRight, CircleHelp, ClipboardList, Home, ListChecks, LogIn, LogOut, Megaphone, MoreHorizontal, Phone, Plus,
  ShieldCheck, Siren, TriangleAlert, UserPlus, Users, X,
} from "lucide-react";
import { AlcaldiaLogo, Logo, LogoMark } from "@/components/layout/logo";
import { CuentaCiudadano } from "@/components/portal/cuenta-ciudadano";
import { RequiereCuenta } from "@/components/portal/requiere-cuenta";
import { useCollection, useConfiguracion, useSesion } from "@/lib/hooks/use-data";
import { cambiarSesion } from "@/lib/services/sistema";
import { cerrarSesionCiudadano, sincronizarSesionCiudadano } from "@/lib/services/ciudadania";
import { comunicadosRecientes } from "@/lib/services/portal-helpers";
import { cn } from "@/lib/utils";

const BASE = "/portal-ciudadano";

/** Secciones que solo ve un ciudadano con cuenta, y qué se le dice a quien no la tiene */
const PRIVADAS: { href: string; que: string }[] = [
  { href: `${BASE}/reportes`, que: "reportar una emergencia" },
  { href: `${BASE}/encuesta`, que: "responder la encuesta" },
  { href: `${BASE}/plan`, que: "crear tu plan familiar" },
  { href: `${BASE}/kit`, que: "revisar tu kit" },
];

type NavItem = { href: string; label: string; icon: typeof Home; badge?: number; etiqueta?: string };

const LEGALES = [{ href: `${BASE}/privacidad`, label: "Tratamiento de datos", icon: ShieldCheck }];

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const config = useConfiguracion();
  const { cargando, sesion, ciudadano } = useSesion();
  const { data: comunicados } = useCollection("comunicados");
  const [more, setMore] = useState(false);

  // El portal se navega con el perfil ciudadano (con o sin cuenta)
  useEffect(() => {
    if (sesion && sesion.tipo !== "ciudadano") cambiarSesion({ ...sesion, tipo: "ciudadano" });
  }, [sesion]);
  useEffect(() => setMore(false), [pathname]);
  // La sesión válida es la del servidor (cookie); el navegador se pone al día al abrir el portal
  useEffect(() => {
    sincronizarSesionCiudadano();
  }, []);

  const conCuenta = !!ciudadano;
  const nuevos = comunicadosRecientes(comunicados, ciudadano?.comunaId).length;
  const active = (href: string) => (href === BASE ? pathname === href : !href.includes("?") && pathname.startsWith(href));
  const privada = PRIVADAS.find((p) => pathname.startsWith(p.href));
  const bloqueada = !cargando && !sesion?.ciudadanoId && !!privada;

  const salir = async () => {
    await cerrarSesionCiudadano();
    router.push(BASE);
  };

  const informacion: NavItem[] = [
    { href: `${BASE}/aprende`, label: "Aprende", icon: BookOpen },
    { href: `${BASE}/comunicados`, label: "Comunicados", icon: Megaphone, badge: conCuenta ? nuevos : 0 },
    { href: `${BASE}/emergencias`, label: "Directorio", icon: Siren },
    { href: `${BASE}/aprende?momento=mitos`, label: "Mitos y verdades", icon: CircleHelp },
  ];
  const grupos: { titulo?: string; items: NavItem[] }[] = conCuenta
    ? [
        { items: [{ href: BASE, label: "Mi inicio", icon: Home }] },
        {
          titulo: "Mi cuenta",
          items: [
            { href: `${BASE}/reportes`, label: "Reportar emergencia", icon: TriangleAlert },
            { href: `${BASE}/encuesta`, label: "Encuesta", icon: ClipboardList, etiqueta: "Pronto" },
            { href: `${BASE}/plan`, label: "Mi plan familiar", icon: Users },
            { href: `${BASE}/kit`, label: "Mi kit", icon: Backpack },
          ],
        },
        { titulo: "Información", items: informacion },
      ]
    : [{ items: [{ href: BASE, label: "Inicio", icon: Home }] }, { titulo: "Información", items: informacion }];

  return (
    <div className="min-h-dvh pb-24 lg:pb-0 lg:pl-64">
      {/* Menú lateral (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white px-4 py-5 lg:flex">
        <Link href={BASE} className="flex flex-col items-center gap-3 border-b border-line pb-5" aria-label="Ir al inicio del portal">
          <AlcaldiaLogo className="h-auto w-48" />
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
                      {l.etiqueta && <span className="rounded-full bg-oro-soft px-1.5 py-0.5 text-[10px] font-bold text-alerta">{l.etiqueta}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-4 space-y-2">
          {conCuenta ? (
            <button onClick={salir} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:bg-fog hover:text-ink">
              <LogOut className="size-5" /> Cerrar sesión
            </button>
          ) : (
            <div className="rounded-2xl border border-line p-3">
              <p className="text-sm font-bold">¿Necesitas reportar?</p>
              <p className="mt-0.5 text-xs text-ink-muted">Crea tu cuenta para reportar emergencias y responder la encuesta.</p>
              <Link href={`${BASE}/registro`} className="mt-3 flex h-10 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-deep">
                <UserPlus className="size-4" /> Crear mi cuenta
              </Link>
              <Link href={`${BASE}/ingresar`} className="mt-1.5 flex h-9 items-center justify-center text-sm font-semibold text-brand hover:underline">Ya tengo cuenta</Link>
            </div>
          )}
          <a href="tel:123" className="flex items-center gap-3 rounded-2xl bg-peligro px-4 py-3.5 text-white transition-colors hover:bg-peligro/90">
            <Phone className="size-6 shrink-0" />
            <span className="leading-tight">
              <span className="block text-xs text-white/85">Emergencia ahora</span>
              <span className="block text-xl font-extrabold">Llamar 123</span>
            </span>
          </a>
          <Link href="/admin" className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-line px-3 py-2.5 text-[13px] font-semibold text-ink-muted transition-colors hover:border-brand/40 hover:text-brand">
            <Briefcase className="size-4" /> <span className="flex-1">Acceso funcionarios</span> <ChevronRight className="size-4" />
          </Link>
        </div>
      </aside>

      {/* Barra superior */}
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur lg:border-transparent lg:bg-fog/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:gap-3 lg:px-8">
          <Link href={BASE} className="flex items-center gap-2.5 lg:hidden" aria-label="Ir al inicio del portal">
            <AlcaldiaLogo className="h-14" />
            <span className="hidden h-8 w-px bg-line min-[420px]:block" aria-hidden />
            <Logo name={config?.nombrePlataforma} className="hidden h-8 min-[420px]:inline-flex [&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <a href="tel:123" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-peligro px-3.5 text-[13px] font-bold text-white hover:bg-peligro/90 lg:hidden">
              <Phone className="size-3.5" /> 123
            </a>
            {conCuenta ? (
              <Link
                href={`${BASE}/comunicados`}
                className="relative hidden size-10 place-items-center rounded-xl border border-line bg-white text-ink/80 hover:text-ink sm:grid"
                aria-label={nuevos ? `Comunicados, ${nuevos} nuevos` : "Comunicados"}
              >
                <Bell className="size-5" />
                {!!nuevos && <span className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-white bg-peligro" />}
              </Link>
            ) : (
              !cargando && !sesion?.ciudadanoId && (
                <>
                  <Link href={`${BASE}/ingresar`} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-brand hover:bg-brand-soft sm:px-4">
                    <LogIn className="size-4" /> Ingresar
                  </Link>
                  <Link href={`${BASE}/registro`} className="hidden h-10 items-center rounded-xl bg-brand px-4 text-sm font-bold text-white hover:bg-brand-deep sm:inline-flex">
                    Registrarme
                  </Link>
                </>
              )
            )}
            {conCuenta && <CuentaCiudadano />}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 lg:px-8">
        {bloqueada && privada ? <RequiereCuenta que={privada.que} /> : children}
      </main>

      <footer className="mx-auto hidden max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-6 text-xs text-ink-muted md:flex lg:px-8">
        <p className="max-w-md">Alcaldía de Santiago de Cali · Programa Cali Preparada. Las alertas oficiales solo las emite la autoridad competente.</p>
        <div className="flex gap-4">
          {LEGALES.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-ink hover:underline">{l.label}</Link>
          ))}
          <Link href="/admin" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"><Briefcase className="size-3.5" /> Acceso funcionarios</Link>
        </div>
      </footer>

      {/* Navegación inferior (celular y tableta) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navegación principal">
        <TabLink href={BASE} label="Inicio" icon={Home} on={active(BASE)} />
        {conCuenta ? (
          <TabLink href={`${BASE}/encuesta`} label="Encuesta" icon={ClipboardList} on={active(`${BASE}/encuesta`)} />
        ) : (
          <TabLink href={`${BASE}/comunicados`} label="Avisos" icon={Megaphone} on={active(`${BASE}/comunicados`)} />
        )}
        {conCuenta ? (
          <Link href={`${BASE}/reportes`} className="flex flex-col items-center gap-1 pb-2 text-[11px] font-bold text-peligro" aria-current={active(`${BASE}/reportes`) ? "page" : undefined}>
            <span className="-mt-6 grid size-14 place-items-center rounded-full border-4 border-white bg-peligro text-white shadow-[0_6px_16px_rgba(200,33,26,0.35)]"><Plus className="size-6" /></span>
            Reportar
          </Link>
        ) : (
          <Link href={`${BASE}/registro`} className="flex flex-col items-center gap-1 pb-2 text-[11px] font-bold text-brand" aria-current={active(`${BASE}/registro`) ? "page" : undefined}>
            <span className="-mt-6 grid size-14 place-items-center rounded-full border-4 border-white bg-brand text-white shadow-[0_6px_16px_rgba(30,74,134,0.35)]"><UserPlus className="size-6" /></span>
            Registrarme
          </Link>
        )}
        <TabLink href={`${BASE}/aprende`} label="Aprende" icon={BookOpen} on={active(`${BASE}/aprende`)} />
        <button onClick={() => setMore(true)} className="relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-ink-muted">
          <MoreHorizontal className="size-5" /> Más
          {conCuenta && !!nuevos && <span className="absolute right-[calc(50%-14px)] top-2 size-2.5 rounded-full border-2 border-white bg-peligro" />}
        </button>
      </nav>

      {more && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-brand-deep/45" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 animate-slide-up rounded-t-2xl bg-white p-4 pb-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">Más opciones</p>
              <button onClick={() => setMore(false)} className="rounded-lg p-1.5 text-ink-muted hover:bg-fog" aria-label="Cerrar"><X className="size-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                ...(conCuenta
                  ? [
                      { href: `${BASE}/reportes?tab=mis`, label: "Mis reportes", icon: ListChecks, badge: 0 },
                      { href: `${BASE}/plan`, label: "Mi plan", icon: Users, badge: 0 },
                      { href: `${BASE}/kit`, label: "Mi kit", icon: Backpack, badge: 0 },
                      { href: `${BASE}/comunicados`, label: "Comunicados", icon: Megaphone, badge: nuevos },
                    ]
                  : [{ href: `${BASE}/ingresar`, label: "Ingresar", icon: LogIn, badge: 0 }]),
                { href: `${BASE}/emergencias`, label: "Directorio", icon: Siren, badge: 0 },
                { href: `${BASE}/aprende?momento=mitos`, label: "Mitos y verdades", icon: CircleHelp, badge: 0 },
                ...LEGALES.map((e) => ({ ...e, badge: 0 })),
              ].map((l) => (
                <Link key={l.href} href={l.href} className="flex items-center gap-3 rounded-card border border-line p-3.5 text-sm font-medium">
                  <l.icon className="size-5 text-brand" /> <span className="flex-1">{l.label}</span>
                  {!!l.badge && <span className="rounded-full bg-peligro px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">{l.badge}</span>}
                </Link>
              ))}
              {conCuenta && (
                <button onClick={salir} className="col-span-2 flex items-center justify-center gap-2 rounded-card border border-line p-3.5 text-sm font-semibold text-ink-muted">
                  <LogOut className="size-5" /> Cerrar sesión
                </button>
              )}
            </div>
            <Link href="/admin" className="mt-4 flex items-center gap-3 border-t border-line pt-4 text-sm font-semibold text-ink-muted">
              <Briefcase className="size-5" /> <span className="flex-1">Acceso funcionarios</span> <ChevronRight className="size-4" />
            </Link>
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
