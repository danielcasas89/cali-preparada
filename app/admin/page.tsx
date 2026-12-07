"use client";

import Link from "next/link";
import { Boxes, Bus, GraduationCap, Home, Inbox, Store, UserPlus, Clock } from "lucide-react";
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
    { label: "Hogares caracterizados", value: ind.hogares, meta: METAS.hogares, icon: Home, href: "/admin/hogares" },
    { label: "Personas capacitadas", value: ind.capacitados, meta: METAS.capacitados, icon: GraduationCap, href: "/admin/actividades" },
    { label: "Kits entregados", value: ind.kitsEntregados, meta: METAS.kits, icon: Boxes, href: "/admin/kits" },
    { label: "Jornadas en el MIO", value: ind.jornadasMio, meta: METAS.jornadasMio, icon: Bus, href: "/admin/actividades" },
    { label: "Jornadas en bulevares y C. C.", value: ind.jornadasBulevares, meta: METAS.jornadasBulevares, icon: Store, href: "/admin/actividades" },
  ];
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
        description={`Hola, ${usuario?.nombre.split(" ")[0] ?? ""}. Indicadores calculados con los datos de demostración; se actualizan al crear o editar registros.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((k) => {
          const p = pct(k.value, k.meta);
          return (
            <Link key={k.label} href={k.href} className="rounded-card border border-line bg-white p-5 shadow-card transition-colors hover:border-brand/30">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-ink-muted">{k.label}</p>
                <k.icon className="size-4 text-ink-faint" />
              </div>
              <p className="tabular mt-3 text-[28px] font-bold leading-none">{formatNumber(k.value)}</p>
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
              <p className="tabular text-xl font-bold">{s.value}</p>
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
