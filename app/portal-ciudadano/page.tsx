"use client";

import Link from "next/link";
import { ArrowRight, Backpack, ChevronRight, Megaphone, TriangleAlert, Users } from "lucide-react";
import { Card, Progress } from "@/components/ui/primitives";
import { ContentArt } from "@/components/shared/content-art";
import { EstadoReporteBadge } from "@/components/shared/status";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { avancePlan } from "@/lib/services/ciudadania";
import { avanceKit, comunicadosVisibles, estadoRevisionKit } from "@/lib/services/portal-helpers";
import { CATEGORIAS_COMUNICADO } from "@/lib/data/constants";
import { cn, formatDate } from "@/lib/utils";

function Ring({ value }: { value: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="size-[84px] -rotate-90" aria-hidden>
      <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="7" />
      <circle cx="40" cy="40" r={r} fill="none" stroke="#3FBF83" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (value / 100) * c} className="transition-[stroke-dashoffset] duration-700" />
    </svg>
  );
}

export default function PortalInicio() {
  const { ciudadano } = useSesion();
  const cat = useCatalogos();
  const { data: planes } = useCollection("planes");
  const { data: checklists } = useCollection("checklists");
  const { data: comunicados } = useCollection("comunicados");
  const { data: contenidos } = useCollection("contenidos");
  const { data: reportes } = useCollection("reportes");

  if (!ciudadano) return null;

  const plan = planes.find((p) => p.id === ciudadano.id);
  const checklist = checklists.find((c) => c.id === ciudadano.id);
  const pPlan = avancePlan(plan);
  const pKit = avanceKit(checklist);
  const total = Math.round((pPlan + pKit) / 2);
  const revision = estadoRevisionKit(checklist);
  const misReportes = reportes.filter((r) => r.ciudadanoId === ciudadano.id);
  const avisos = comunicadosVisibles(comunicados, ciudadano.comunaId).slice(0, 3);
  const recomendaciones = contenidos.filter((c) => c.publicado).slice(0, 3);
  const estadoTexto = total >= 80 ? "Su hogar está bien preparado" : total >= 40 ? "Su hogar va por buen camino" : "Su hogar necesita prepararse";

  const accesos = [
    { href: "/portal-ciudadano/plan", icon: Users, titulo: "Mi plan familiar", detalle: `${pPlan}% diligenciado`, valor: pPlan },
    { href: "/portal-ciudadano/kit", icon: Backpack, titulo: "Mi kit de emergencia", detalle: `${pKit}% de elementos disponibles`, valor: pKit },
    { href: "/portal-ciudadano/reportes", icon: TriangleAlert, titulo: "Reportar un riesgo", detalle: misReportes.length ? `${misReportes.length} ${misReportes.length === 1 ? "reporte enviado" : "reportes enviados"}` : "Grietas, muros, postes, escapes", valor: null },
  ];

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl bg-brand text-white">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm text-white/70">Hola,</p>
            <h1 className="mt-0.5 text-2xl font-bold text-white sm:text-3xl">{ciudadano.nombres} {ciudadano.apellidos.split(" ")[0]}</h1>
            <p className="mt-2 text-sm text-white/75">{cat.comuna(ciudadano.comunaId)} · Barrio {cat.barrio(ciudadano.barrioId)}</p>
          </div>
          <div className="flex items-center gap-4 rounded-xl bg-white/[0.07] p-4 ring-1 ring-inset ring-white/10">
            <div className="relative">
              <Ring value={total} />
              <span className="tabular absolute inset-0 grid place-items-center text-lg font-bold">{total}%</span>
            </div>
            <div>
              <p className="text-xs text-white/65">Preparación familiar</p>
              <p className="mt-0.5 font-semibold">{estadoTexto}</p>
              <p className="mt-1 text-xs text-white/65">Promedio entre plan familiar y kit</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {accesos.map((a) => (
          <Link key={a.href} href={a.href} className="group rounded-card border border-line bg-white p-5 transition-colors hover:border-brand/30">
            <div className="flex items-start justify-between">
              <div className={cn("grid size-10 place-items-center rounded-xl", a.valor === null ? "bg-peligro-soft text-peligro" : "bg-guadua-soft text-guadua-dark")}>
                <a.icon className="size-5" />
              </div>
              <ChevronRight className="size-5 text-ink-faint transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="mt-4 font-semibold">{a.titulo}</p>
            <p className="mt-0.5 text-sm text-ink-muted">{a.detalle}</p>
            {a.valor !== null && <Progress className="mt-3" value={a.valor} tono="guadua" label={a.titulo} />}
          </Link>
        ))}
      </section>

      {revision.vencida && (
        <Link href="/portal-ciudadano/kit" className="flex items-center gap-3 rounded-card border border-amber-200 bg-alerta-soft px-4 py-3 text-sm text-amber-900">
          <Backpack className="size-5 shrink-0" />
          <span className="flex-1">
            {revision.dias === null ? "Aún no ha revisado su kit de emergencia." : `Han pasado ${revision.dias} días desde la última revisión de su kit.`} Le recomendamos revisarlo.
          </span>
          <ArrowRight className="size-4" />
        </Link>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Últimos comunicados</h2>
            <Link href="/portal-ciudadano/comunicados" className="text-sm font-medium text-brand hover:underline">Ver todos</Link>
          </div>
          <Card className="divide-y divide-line">
            {avisos.length === 0 && <p className="p-5 text-sm text-ink-muted">No hay comunicados publicados por ahora.</p>}
            {avisos.map((c) => (
              <article key={c.id} className="flex gap-4 p-5">
                <Megaphone className="mt-0.5 size-5 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-xs text-ink-muted">
                    {formatDate(c.fechaPublicacion)} · {CATEGORIAS_COMUNICADO.find((x) => x.id === c.categoria)?.nombre}
                    {c.audiencia !== "todos" && ` · ${cat.comuna(c.audiencia)}`}
                  </p>
                  <h3 className="mt-1 font-semibold">{c.titulo}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{c.mensaje}</p>
                </div>
              </article>
            ))}
          </Card>
          <p className="mt-2 text-xs text-ink-faint">Mensajes de demostración. Las alertas oficiales solo las emite la autoridad competente.</p>

          {misReportes.length > 0 && (
            <>
              <div className="mb-3 mt-8 flex items-center justify-between">
                <h2 className="text-lg font-bold">Mis reportes</h2>
                <Link href="/portal-ciudadano/reportes?tab=mis" className="text-sm font-medium text-brand hover:underline">Ver estado</Link>
              </div>
              <Card className="divide-y divide-line">
                {misReportes.slice(0, 3).map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="tabular text-sm font-semibold">{r.radicado}</p>
                      <p className="truncate text-xs text-ink-muted">{cat.tipoRiesgo(r.tipoRiesgoId)} · {formatDate(r.fecha)}</p>
                    </div>
                    <EstadoReporteBadge estado={r.estado} />
                  </div>
                ))}
              </Card>
            </>
          )}
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Prepárese ante un sismo</h2>
            <Link href="/portal-ciudadano/aprende" className="text-sm font-medium text-brand hover:underline">Aprende</Link>
          </div>
          <div className="space-y-3">
            {recomendaciones.map((c) => (
              <Link key={c.id} href={`/portal-ciudadano/aprende/${c.id}`} className="flex gap-4 overflow-hidden rounded-card border border-line bg-white hover:border-brand/30">
                <ContentArt categoriaId={c.categoriaId} imagen={c.imagen} className="h-auto w-24 shrink-0 [&_svg.relative]:size-7" alt={c.titulo} />
                <div className="py-3.5 pr-4">
                  <p className="font-semibold leading-snug">{c.titulo}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{c.descripcion}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
