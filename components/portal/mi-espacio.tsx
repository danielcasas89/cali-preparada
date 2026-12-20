"use client";

import Link from "next/link";
import { NumeroSorteo } from "@/components/portal/numero-sorteo";
import { ArrowRight, Backpack, BookOpen, ChevronRight, ClipboardList, Megaphone, Phone, TriangleAlert, Users } from "lucide-react";
import { Card, Progress } from "@/components/ui/primitives";
import { ContentArt } from "@/components/shared/content-art";
import { EstadoReporteBadge } from "@/components/shared/status";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { avancePlan } from "@/lib/services/ciudadania";
import { avanceKit, comunicadosVisibles, estadoRevisionKit, PASOS_PLAN } from "@/lib/services/portal-helpers";
import { CATEGORIAS_COMUNICADO, ESTADOS_REPORTE, KIT_ITEMS } from "@/lib/data/constants";
import { cn, formatDate } from "@/lib/utils";

const PASOS_REPORTE = ESTADOS_REPORTE.filter((e) => e.id !== "descartado");

export function MiEspacio() {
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
  const avisos = comunicadosVisibles(comunicados, ciudadano.comunaId);
  const destacado = avisos[0];
  const recomendaciones = contenidos.filter((c) => c.publicado).slice(0, 3);
  const pasosFaltantes = plan ? PASOS_PLAN.filter((p) => !p.completo(plan)) : PASOS_PLAN;
  const faltanKit = KIT_ITEMS.length - KIT_ITEMS.filter((i) => checklist?.items[i.id]).length;

  const siguientePlan = pasosFaltantes[0];

  return (
    <div className="space-y-6">
      {destacado && (
        <Link href="/portal-ciudadano/comunicados" className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-alerta-soft px-4 py-3 text-sm text-amber-950 transition-colors hover:border-amber-300">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-alerta"><Megaphone className="size-[18px]" /></span>
          <span className="min-w-0 flex-1">
            <span className="font-bold">{CATEGORIAS_COMUNICADO.find((x) => x.id === destacado.categoria)?.nombre}: </span>
            <span className="line-clamp-2 sm:line-clamp-1 sm:inline">{destacado.titulo}</span>
          </span>
          <span className="hidden shrink-0 font-bold text-alerta sm:inline">Ver comunicado →</span>
          <ChevronRight className="size-5 shrink-0 text-alerta sm:hidden" />
        </Link>
      )}

      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Hola, {ciudadano.nombres}</h1>
        <p className="mt-1 text-sm text-ink-muted sm:text-[15px]">{cat.comuna(ciudadano.comunaId)} · Barrio {cat.barrio(ciudadano.barrioId)}</p>
      </div>

      <NumeroSorteo numero={ciudadano.numeroSorteo} />

      <section className="grid gap-5 lg:grid-cols-2" aria-label="Acciones principales">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-br from-peligro to-[#9E1A14] p-6 text-white sm:p-7">
          <div>
            <span className="grid size-12 place-items-center rounded-2xl bg-white/15"><TriangleAlert className="size-6" /></span>
            <h2 className="mt-4 text-2xl font-extrabold text-white">Reportar una emergencia</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/90">Grietas en viviendas, muros o fachadas en peligro, postes caídos, escapes de gas o fugas de agua. El equipo del programa revisa cada reporte.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/portal-ciudadano/reportes" className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 font-bold text-peligro transition-colors hover:bg-peligro-soft">
              Reportar ahora <ChevronRight className="size-4" />
            </Link>
            <a href="tel:123" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/95 underline-offset-2 hover:underline"><Phone className="size-4" /> Peligro inmediato: llame al 123</a>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-line bg-white p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-oro-soft text-alerta"><ClipboardList className="size-6" /></span>
              <span className="rounded-full bg-oro-soft px-2.5 py-1 text-xs font-bold text-alerta">En preparación</span>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold">Encuesta del programa</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">Pronto podrás responder aquí la encuesta del programa. Te avisaremos cuando esté lista.</p>
          </div>
          <Link href="/portal-ciudadano/encuesta" className="inline-flex h-12 w-fit items-center gap-2 rounded-xl border-[1.5px] border-line px-5 font-bold text-brand transition-colors hover:bg-brand-soft">
            Ver la encuesta <ChevronRight className="size-4" />
          </Link>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col gap-5 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Prepara tu hogar</h2>
            <span className="tabular text-sm font-bold text-ink-muted">{total}%</span>
          </div>
          {[
            { href: siguientePlan ? `/portal-ciudadano/plan?paso=${siguientePlan.id}` : "/portal-ciudadano/plan", icon: Users, titulo: "Plan familiar", detalle: !plan ? "Aún no lo has creado" : pasosFaltantes.length ? `Siguiente: ${siguientePlan?.titulo.toLowerCase()}` : "Completo", valor: pPlan, tono: "brand" as const, color: "bg-brand-soft text-brand", texto: "text-brand" },
            { href: "/portal-ciudadano/kit", icon: Backpack, titulo: "Kit de emergencia", detalle: faltanKit ? `Te ${faltanKit === 1 ? "falta 1 elemento" : `faltan ${faltanKit} elementos`}${revision.dias !== null && revision.vencida ? " · revisión pendiente" : ""}` : "Completo", valor: pKit, tono: "guadua" as const, color: "bg-guadua-soft text-guadua-dark", texto: "text-guadua-dark" },
          ].map((p) => (
            <Link key={p.titulo} href={p.href} className="group flex items-center gap-4">
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", p.color)}><p.icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-bold group-hover:underline">{p.titulo}</span>
                  <span className={cn("tabular font-extrabold", p.texto)}>{p.valor}%</span>
                </span>
                <span className="block truncate text-[13px] text-ink-muted">{p.detalle}</span>
                <Progress className="mt-2" value={p.valor} tono={p.tono} label={p.titulo} />
              </span>
            </Link>
          ))}
        </Card>

        <Card className="rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Mis reportes</h2>
            {misReportes.length > 0 && <Link href="/portal-ciudadano/reportes?tab=mis" className="text-sm font-bold text-brand hover:underline">Ver todos</Link>}
          </div>
          {misReportes.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line p-5 text-center">
              <p className="text-sm text-ink-muted">Aún no has enviado reportes.</p>
              <Link href="/portal-ciudadano/reportes" className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline">Reportar una emergencia <ArrowRight className="size-4" /></Link>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {misReportes.slice(0, 3).map((r) => {
                const idx = PASOS_REPORTE.findIndex((p) => p.id === r.estado);
                return (
                  <li key={r.id}>
                    <Link href="/portal-ciudadano/reportes?tab=mis" className="flex items-center gap-3 py-3">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{cat.tipoRiesgo(r.tipoRiesgoId)}</span>
                        <span className="tabular block text-xs text-ink-muted">{r.radicado} · {formatDate(r.fecha)}</span>
                      </span>
                      {r.estado !== "descartado" && (
                        <span className="hidden gap-1 sm:flex" aria-label={`Paso ${idx + 1} de ${PASOS_REPORTE.length}`}>
                          {PASOS_REPORTE.map((p, i) => <span key={p.id} className={cn("h-1.5 w-5 rounded-full", i <= idx ? "bg-guadua" : "bg-slate-200")} />)}
                        </span>
                      )}
                      <EstadoReporteBadge estado={r.estado} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

        <Card className="rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Aprende en pocos minutos</h2>
            <Link href="/portal-ciudadano/aprende" className="text-sm font-bold text-brand hover:underline">Ver todo</Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {recomendaciones.map((c) => (
              <Link key={c.id} href={`/portal-ciudadano/aprende/${c.id}`} className="flex overflow-hidden rounded-2xl border border-line transition-colors hover:border-brand/30 sm:flex-col">
                <ContentArt categoriaId={c.categoriaId} imagen={c.imagen} className="h-auto w-24 shrink-0 sm:h-24 sm:w-full [&_svg.relative]:size-8" alt={c.titulo} />
                <p className="p-3 text-[13.5px] font-bold leading-snug">{c.titulo}</p>
              </Link>
            ))}
            {recomendaciones.length === 0 && (
              <p className="flex items-center gap-2 text-sm text-ink-muted sm:col-span-3"><BookOpen className="size-4" /> Pronto publicaremos contenidos.</p>
            )}
          </div>
        </Card>


      <p className="text-xs text-ink-faint">Las alertas oficiales solo las emite la autoridad competente.</p>
    </div>
  );
}
