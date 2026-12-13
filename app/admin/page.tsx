"use client";

import Link from "next/link";
import { Boxes, Bus, ChevronRight, ClipboardCheck, GraduationCap, Home, Inbox, MessageSquareWarning, Store, UserPlus, Clock } from "lucide-react";
import { Card, CardHeader, Progress, PageHeader, Skeleton } from "@/components/ui/primitives";
import { GroupedBarChart, HorizontalBars, SERIE, SimpleBarChart } from "@/components/charts/charts";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { actividadesPorSemana, calcularIndicadores, componentes, conteoPor, hogaresPorComuna } from "@/lib/services/indicadores";
import { METAS } from "@/lib/data/constants";
import { cn, formatDateTime, formatNumber, pct } from "@/lib/utils";

export default function DashboardPage() {
  const cat = useCatalogos();
  const { usuario } = useSesion();
  const { data: hogares, loading } = useCollection("hogares");
  const { data: actividades } = useCollection("actividades");
  const { data: kits } = useCollection("kits");
  const { data: reportes } = useCollection("reportes");
  const { data: ciudadanos } = useCollection("ciudadanos");
  const { data: auditoria } = useCollection("auditoria");

  if (loading) return <Skeleton className="h-96" />;

  const ind = calcularIndicadores({ hogares, actividades, kits, reportes, ciudadanos });
  const kpis = [
    { label: "Hogares caracterizados", value: ind.hogares, meta: METAS.hogares, icon: Home, href: "/admin/hogares", tono: "bg-brand-soft text-brand" },
    { label: "Personas capacitadas", value: ind.capacitados, meta: METAS.capacitados, icon: GraduationCap, href: "/admin/actividades", tono: "bg-guadua-soft text-guadua-dark" },
    { label: "Kits entregados", value: ind.kitsEntregados, meta: METAS.kits, icon: Boxes, href: "/admin/kits", tono: "bg-oro-soft text-alerta" },
    { label: "Jornadas en el MIO", value: ind.jornadasMio, meta: METAS.jornadasMio, icon: Bus, href: "/admin/actividades", tono: "bg-violet-50 text-violet-700" },
    { label: "Jornadas en bulevares y C. C.", value: ind.jornadasBulevares, meta: METAS.jornadasBulevares, icon: Store, href: "/admin/actividades", tono: "bg-sky-50 text-sky-700" },
  ];
  const sinRevisar = reportes.filter((r) => r.estado === "recibido").length;
  const porVerificar = hogares.filter((h) => h.estado === "completa").length;
  const pendientes = [
    { total: sinRevisar, titulo: sinRevisar === 1 ? "reporte ciudadano sin revisar" : "reportes ciudadanos sin revisar", href: "/admin/reportes", icon: MessageSquareWarning },
    { total: porVerificar, titulo: porVerificar === 1 ? "encuesta completa por verificar" : "encuestas completas por verificar", href: "/admin/hogares", icon: ClipboardCheck },
  ].filter((p) => p.total > 0);
  const porComuna = hogaresPorComuna(hogares, cat.comunas);
  const porSemana = actividadesPorSemana(actividades);
  const porTipo = conteoPor(reportes, (r) => r.tipoRiesgoId);
  const reportesCat = cat.tiposRiesgo.map((t) => ({ label: t.nombre, value: porTipo.get(t.id) ?? 0 })).sort((a, b) => b.value - a.value);
  const reportesComuna = conteoPor(reportes, (r) => r.comunaId);
  const hogaresComuna = conteoPor(hogares.filter((h) => h.estado !== "borrador"), (h) => h.comunaId);
  const maxHog = Math.max(1, ...hogaresComuna.values());

  return (
    <div>
      <PageHeader
        title="Dashboard del programa"
        description={`Hola, ${usuario?.nombre.split(" ")[0] ?? ""}. Indicadores calculados con los registros de la plataforma; se actualizan al crear o editar registros.`}
      />

      {pendientes.length > 0 && (
        <section className="mb-6 flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-brand to-brand-deep p-5 text-white sm:p-6 lg:flex-row lg:items-center">
          <div className="lg:w-64 lg:shrink-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-sky-200">Requiere atención</p>
            <p className="mt-1 text-xl font-extrabold text-white">Pendientes del equipo</p>
          </div>
          <div className="grid flex-1 gap-3 sm:grid-cols-2">
            {pendientes.map((p) => (
              <Link key={p.href} href={p.href} className="group flex items-center gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/15">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand"><p.icon className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="tabular block text-2xl font-extrabold leading-none">{p.total}</span>
                  <span className="mt-1 block text-sm text-white/85">{p.titulo}</span>
                </span>
                <span className="hidden items-center gap-1 text-sm font-bold sm:flex">Revisar <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((k) => {
          const p = pct(k.value, k.meta);
          return (
            <Link key={k.label} href={k.href} className="flex flex-col rounded-card border border-line bg-white p-5 shadow-card transition-colors hover:border-brand/30">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-semibold text-ink-muted">{k.label}</p>
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", k.tono)}><k.icon className="size-[18px]" /></span>
              </div>
              <p className="tabular mt-auto pt-3 text-[30px] font-extrabold leading-none">{formatNumber(k.value)}</p>
              <p className="mt-1 text-xs text-ink-muted">Meta {formatNumber(k.meta)} · {p}%</p>
              <Progress value={p} className="mt-3" tono="guadua" label={k.label} />
            </Link>
          );
        })}
      </div>

      <Card className="mt-4 grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          { icon: Inbox, label: "Reportes ciudadanos recibidos", value: ind.reportes, href: "/admin/reportes" },
          { icon: Clock, label: "Reportes pendientes de revisión", value: ind.reportesPendientes, href: "/admin/reportes", alerta: ind.reportesPendientes > 0 },
          { icon: UserPlus, label: "Ciudadanos registrados en la plataforma", value: ind.ciudadanos, href: "/admin/informes" },
        ].map((s) => (
          <Link key={s.label} href={s.href} className="flex items-center gap-4 px-5 py-4 hover:bg-fog/60">
            <div className={cn("grid size-10 place-items-center rounded-xl", s.alerta ? "bg-alerta-soft text-alerta" : "bg-brand-soft text-brand")}>
              <s.icon className="size-5" />
            </div>
            <div>
              <p className="tabular text-xl font-extrabold">{s.value}</p>
              <p className="text-[13px] text-ink-muted">{s.label}</p>
            </div>
          </Link>
        ))}
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Hogares caracterizados por comuna" description="Encuestas completas y verificadas" />
          <div className="p-4">
            <SimpleBarChart data={porComuna} x="comuna" y="hogares" name="Hogares" />
          </div>
        </Card>
        <Card>
          <CardHeader title="Actividades realizadas por semana" description="Últimas 12 semanas con registros" />
          <div className="p-4">
            <GroupedBarChart
              data={porSemana}
              x="semana"
              series={[
                { key: "talleres", name: "Talleres comunitarios", color: SERIE.a },
                { key: "jornadas", name: "Jornadas MIO, bulevares y C. C.", color: SERIE.b },
              ]}
            />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader title="Reportes por categoría" description={`${reportes.length} reportes en total`} />
          <div className="p-5">
            <HorizontalBars data={reportesCat} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Avance por componente" description="Valor actual frente a la meta del programa" />
          <ul className="space-y-4 p-5">
            {componentes(ind).map((c) => (
              <li key={c.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span>{c.nombre}</span>
                  <span className="tabular font-semibold">{pct(c.valor, c.meta)}%</span>
                </div>
                <Progress value={pct(c.valor, c.meta)} className="mt-1.5" label={c.nombre} />
                <p className="tabular mt-1 text-xs text-ink-muted">{formatNumber(c.valor)} de {formatNumber(c.meta)}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Actividad reciente" description="Últimas acciones registradas en la plataforma" />
          <ul className="divide-y divide-line">
            {auditoria.slice(0, 7).map((e) => (
              <li key={e.id} className="px-5 py-3">
                <p className="text-sm">{e.descripcion}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{e.usuario} · {formatDateTime(e.fecha)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Distribución geográfica"
          description="Hogares caracterizados y reportes ciudadanos por comuna. La intensidad del color indica concentración de hogares."
          action={<Link href="/admin/mapa" className="whitespace-nowrap text-sm font-medium text-brand hover:underline">Abrir visor</Link>}
        />
        <div className="grid grid-cols-3 gap-2 p-5 sm:grid-cols-6 lg:grid-cols-11">
          {cat.comunas.map((c) => {
            const h = hogaresComuna.get(c.id) ?? 0;
            const r = reportesComuna.get(c.id) ?? 0;
            const intensity = h / maxHog;
            return (
              <div
                key={c.id}
                className="rounded-lg border border-line p-2.5 text-center"
                style={{ background: h ? `rgba(51,102,204,${0.08 + intensity * 0.55})` : undefined }}
                title={`${c.nombre}: ${h} hogares, ${r} reportes`}
              >
                <p className={cn("text-xs font-semibold", intensity > 0.6 ? "text-white" : "text-ink")}>C{c.numero}</p>
                <p className={cn("tabular text-[11px]", intensity > 0.6 ? "text-white/85" : "text-ink-muted")}>{h} h · {r} r</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
