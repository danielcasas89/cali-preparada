"use client";

import Link from "next/link";
import { ArrowRight, Backpack, BookOpen, ChevronRight, Clock, ListChecks, MapPin, Megaphone, PartyPopper, Phone, TriangleAlert, Users } from "lucide-react";
import { Card, Progress } from "@/components/ui/primitives";
import { ContentArt } from "@/components/shared/content-art";
import { EstadoReporteBadge } from "@/components/shared/status";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { avancePlan } from "@/lib/services/ciudadania";
import { avanceKit, comunicadosVisibles, estadoRevisionKit, PASOS_PLAN } from "@/lib/services/portal-helpers";
import { CATEGORIAS_COMUNICADO, ESTADOS_REPORTE, KIT_ITEMS } from "@/lib/data/constants";
import { cn, formatDate } from "@/lib/utils";

function Ring({ value }: { value: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-[72px] shrink-0 sm:size-32">
      <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="8" />
        <circle cx="40" cy="40" r={r} fill="none" stroke="#5FD08F" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (value / 100) * c} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <span className="tabular absolute inset-0 grid place-items-center text-lg font-extrabold sm:text-3xl">{value}%</span>
    </div>
  );
}

const PASOS_REPORTE = ESTADOS_REPORTE.filter((e) => e.id !== "descartado");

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
  const avisos = comunicadosVisibles(comunicados, ciudadano.comunaId);
  const destacado = avisos[0];
  const recomendaciones = contenidos.filter((c) => c.publicado).slice(0, 3);
  const pasosFaltantes = plan ? PASOS_PLAN.filter((p) => !p.completo(plan)) : PASOS_PLAN;
  const faltanKit = KIT_ITEMS.length - KIT_ITEMS.filter((i) => checklist?.items[i.id]).length;

  // Siguiente paso: lo que más le falta al hogar para estar preparado
  const siguiente = (() => {
    const pendiente = pasosFaltantes[0];
    if (!plan) return { titulo: "Cree el plan familiar de su hogar", texto: "Acuerde con su familia qué hará cada uno si ocurre un sismo. Le guiamos paso a paso.", href: "/portal-ciudadano/plan", minutos: 5, cta: "Empezar ahora" };
    if (pendiente) return { titulo: `Complete: ${pendiente.titulo.toLowerCase()}`, texto: `${pendiente.ayuda}. Es uno de los ${pasosFaltantes.length} pasos que le faltan a su plan familiar.`, href: `/portal-ciudadano/plan?paso=${pendiente.id}`, minutos: pendiente.minutos, cta: "Completar ahora" };
    if (faltanKit > 0) return { titulo: `Complete su kit: le ${faltanKit === 1 ? "falta 1 elemento" : `faltan ${faltanKit} elementos`}`, texto: "Su plan familiar está listo. Ahora revise qué elementos le faltan en su maleta de emergencia.", href: "/portal-ciudadano/kit", minutos: 3, cta: "Revisar mi kit" };
    if (revision.vencida) return { titulo: "Es momento de revisar su kit", texto: "Verifique fechas de vencimiento de agua, alimentos y medicamentos.", href: "/portal-ciudadano/kit", minutos: 3, cta: "Revisar mi kit" };
    return null;
  })();

  const accesos = [
    { href: "/portal-ciudadano/reportes", icon: TriangleAlert, titulo: "Reportar un riesgo", detalle: "Grietas, muros, postes, gas o agua", tono: "bg-peligro-soft text-peligro", destacado: true },
    { href: "/portal-ciudadano/plan", icon: MapPin, titulo: "Mi punto de encuentro", detalle: plan?.puntoEncuentroBarrio || "Aún no lo ha definido", tono: "bg-brand-soft text-brand" },
    { href: "/portal-ciudadano/kit", icon: ListChecks, titulo: "Revisar mi kit", detalle: revision.dias === null ? "Sin revisiones registradas" : revision.vencida ? "Revisión pendiente" : `Próxima revisión en ${revision.proxima} días`, tono: "bg-guadua-soft text-guadua-dark" },
    { href: "/portal-ciudadano/emergencias", icon: Phone, titulo: "Directorio", detalle: "123 · 119 · 132 · 144 · 106", tono: "bg-violet-50 text-violet-700" },
  ];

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

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <section className="flex items-start gap-4 rounded-3xl bg-gradient-to-br from-brand to-brand-deep p-5 text-white sm:items-center sm:gap-7 sm:p-7">
          <Ring value={total} />
          <div className="min-w-0 flex-1">
            {siguiente ? (
              <>
                <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-sky-200">Su siguiente paso</p>
                <h2 className="mt-1.5 text-xl font-extrabold leading-snug text-white sm:text-2xl">{siguiente.titulo}</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-[15px]">{siguiente.texto}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link href={siguiente.href} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 font-bold text-brand transition-colors hover:bg-brand-soft">
                    {siguiente.cta} <ChevronRight className="size-4" />
                  </Link>
                  <span className="inline-flex items-center gap-1.5 text-[13px] text-white/85"><Clock className="size-4" /> Toma unos {siguiente.minutos} {siguiente.minutos === 1 ? "minuto" : "minutos"}</span>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-sky-200">¡Muy bien!</p>
                <h2 className="mt-1.5 flex items-center gap-2 text-xl font-extrabold text-white sm:text-2xl"><PartyPopper className="size-6" /> Su hogar está preparado</h2>
                <p className="mt-2 text-sm text-white/85">Mantenga su kit al día y repase con su familia qué hacer en caso de sismo.</p>
                <Link href="/portal-ciudadano/aprende" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 font-bold text-brand">Seguir aprendiendo <ChevronRight className="size-4" /></Link>
              </>
            )}
          </div>
        </section>

        <Card className="flex flex-col gap-5 rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Preparación de su hogar</h2>
            <span className="tabular text-sm font-bold text-ink-muted">{total}%</span>
          </div>
          {[
            { href: "/portal-ciudadano/plan", icon: Users, titulo: "Plan familiar", detalle: pasosFaltantes.length ? `Faltan ${pasosFaltantes.length} de ${PASOS_PLAN.length} pasos` : "Completo", valor: pPlan, tono: "brand" as const, color: "bg-brand-soft text-brand", texto: "text-brand" },
            { href: "/portal-ciudadano/kit", icon: Backpack, titulo: "Kit de emergencia", detalle: faltanKit ? `Le ${faltanKit === 1 ? "falta 1 elemento" : `faltan ${faltanKit} elementos`}` : "Completo", valor: pKit, tono: "guadua" as const, color: "bg-guadua-soft text-guadua-dark", texto: "text-guadua-dark" },
          ].map((p) => (
            <Link key={p.href} href={p.href} className="group flex items-center gap-4">
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", p.color)}><p.icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-bold group-hover:underline">{p.titulo}</span>
                  <span className={cn("tabular font-extrabold", p.texto)}>{p.valor}%</span>
                </span>
                <span className="block text-[13px] text-ink-muted">{p.detalle}</span>
                <Progress className="mt-2" value={p.valor} tono={p.tono} label={p.titulo} />
              </span>
            </Link>
          ))}
        </Card>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Accesos rápidos">
        {accesos.map((a) => (
          <Link
            key={a.titulo}
            href={a.href}
            className={cn(
              "group flex flex-col gap-3 rounded-2xl border bg-white p-4 transition-colors sm:p-5",
              a.destacado ? "border-2 border-peligro/70 hover:border-peligro" : "border-line hover:border-brand/30",
            )}
          >
            <span className={cn("grid size-11 place-items-center rounded-xl sm:size-12", a.tono)}><a.icon className="size-5 sm:size-6" /></span>
            <span>
              <span className="block font-bold leading-snug">{a.titulo}</span>
              <span className="mt-0.5 line-clamp-2 block text-[13px] text-ink-muted">{a.detalle}</span>
            </span>
          </Link>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Aprenda en pocos minutos</h2>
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

        <Card className="rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Mis reportes</h2>
            {misReportes.length > 0 && <Link href="/portal-ciudadano/reportes?tab=mis" className="text-sm font-bold text-brand hover:underline">Ver todos</Link>}
          </div>
          {misReportes.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line p-5 text-center">
              <p className="text-sm text-ink-muted">Aún no ha enviado reportes.</p>
              <Link href="/portal-ciudadano/reportes" className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline">Reportar un riesgo <ArrowRight className="size-4" /></Link>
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

      <p className="text-xs text-ink-faint">Mensajes de demostración. Las alertas oficiales solo las emite la autoridad competente.</p>
    </div>
  );
}
