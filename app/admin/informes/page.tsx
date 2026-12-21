"use client";

import { useState } from "react";
import { BarChart3, Boxes, ClipboardList, Download, GraduationCap, Home, MapPinned, MessageSquareWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, PageHeader } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection } from "@/lib/hooks/use-data";
import { registrarExportacion } from "@/lib/services/gestion";
import { calcularIndicadores, componentes } from "@/lib/services/indicadores";
import { ESTADOS_REPORTE, NIVELES_DANO, TIPOS_ACTIVIDAD } from "@/lib/data/constants";
import { downloadCSV, formatNumber, pct } from "@/lib/utils";

export default function InformesPage() {
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { data: hogares } = useCollection("hogares");
  const { data: actividades } = useCollection("actividades");
  const { data: kits } = useCollection("kits");
  const { data: reportes } = useCollection("reportes");
  const { data: ciudadanos } = useCollection("ciudadanos");
  const ind = calcularIndicadores({ hogares, actividades, kits, reportes, ciudadanos });

  const porComuna = cat.comunas.map((c) => {
    const h = hogares.filter((x) => x.comunaId === c.id && x.estado !== "borrador");
    return {
      comuna: c.nombre,
      hogares_caracterizados: h.length,
      personas_en_hogares: h.reduce((s, x) => s + x.integrantes, 0),
      hogares_con_plan: h.filter((x) => x.tienePlan).length,
      hogares_con_danos_graves: h.filter((x) => x.danos === "grave").length,
      kits_entregados: kits.filter((k) => k.estado === "entregado" && h.some((x) => x.id === k.hogarId)).length,
      reportes_ciudadanos: reportes.filter((r) => r.comunaId === c.id).length,
      talleres_realizados: actividades.filter((a) => a.comunaId === c.id && a.tipoId === "taller" && a.estado === "realizada").length,
      ciudadanos_registrados: ciudadanos.filter((x) => x.comunaId === c.id).length,
    };
  });

  const informes = [
    {
      id: "hogares", icon: Home, titulo: "Hogares caracterizados", desc: "Detalle de cada encuesta con ubicación, composición, afectación y preparación.", n: hogares.length,
      rows: () => hogares.map((h) => ({ codigo: h.codigo, estado: h.estado, comuna: cat.comuna(h.comunaId), barrio: cat.barrio(h.barrioId), tipo_vivienda: cat.tipoVivienda(h.tipoViviendaId), integrantes: h.integrantes, ninos: h.ninos, mayores: h.mayores, discapacidad: h.discapacidad, gestantes: h.gestantes, danos: NIVELES_DANO.find((n) => n.id === h.danos)?.nombre, evacuacion: h.evacuacion ? "Sí" : "No", rufe_rud: h.inscripcionRegistro, tiene_plan: h.tienePlan ? "Sí" : "No", tiene_maleta: h.tieneMaleta ? "Sí" : "No", apoyo_psicosocial: h.apoyoPsicosocial ? "Sí" : "No", fecha_encuesta: h.fechaEncuesta })),
    },
    { id: "comuna", icon: MapPinned, titulo: "Consolidado por comuna", desc: "Hogares, personas, kits, reportes, talleres y registros por cada comuna.", n: porComuna.length, rows: () => porComuna },
    {
      id: "actividades", icon: GraduationCap, titulo: "Actividades", desc: "Talleres y jornadas con personas capacitadas e impactadas estimadas.", n: actividades.length,
      rows: () => actividades.map((a) => ({ fecha: a.fecha, tipo: TIPOS_ACTIVIDAD.find((t) => t.id === a.tipoId)?.nombre, nombre: a.nombre, comuna: cat.comuna(a.comunaId), ubicacion: a.ubicacion, responsable: a.responsable, estado: a.estado, personas_capacitadas: a.tipoId === "taller" ? a.participantes : 0, personas_impactadas_estimadas: a.tipoId !== "taller" ? a.participantes : 0 })),
    },
    {
      id: "kits", icon: Boxes, titulo: "Kits entregados", desc: "Kits con estado entregado, hogar beneficiario y acta.", n: kits.filter((k) => k.estado === "entregado").length,
      rows: () => kits.filter((k) => k.estado === "entregado").map((k) => { const h = hogares.find((x) => x.id === k.hogarId); return { kit: k.codigo, acta: k.actaNumero, fecha_entrega: k.fechaEntrega, hogar: h?.codigo, beneficiario: k.beneficiario, comuna: cat.comuna(h?.comunaId), barrio: cat.barrio(h?.barrioId), responsable: k.responsable }; }),
    },
    {
      id: "reportes", icon: MessageSquareWarning, titulo: "Reportes ciudadanos", desc: "Reportes con tipo de riesgo, ubicación, estado y responsable.", n: reportes.length,
      rows: () => reportes.map((r) => ({ radicado: r.radicado, fecha: r.fecha.slice(0, 10), tipo: cat.tipoRiesgo(r.tipoRiesgoId), comuna: cat.comuna(r.comunaId), barrio: cat.barrio(r.barrioId), estado: ESTADOS_REPORTE.find((e) => e.id === r.estado)?.nombre, responsable: r.responsable ?? "", cambios: r.historial.length - 1 })),
    },
    {
      id: "indicadores", icon: BarChart3, titulo: "Indicadores generales del programa", desc: "Avance de cada componente frente a su meta.", n: componentes(ind).length + 3,
      rows: () => [
        ...componentes(ind).map((c) => ({ indicador: c.nombre, valor: c.valor, meta: c.meta, avance_pct: pct(c.valor, c.meta) })),
        { indicador: "Reportes ciudadanos recibidos", valor: ind.reportes, meta: "", avance_pct: "" },
        { indicador: "Reportes pendientes de revisión", valor: ind.reportesPendientes, meta: "", avance_pct: "" },
        { indicador: "Ciudadanos registrados", valor: ind.ciudadanos, meta: "", avance_pct: "" },
      ],
    },
  ];

  const exportar = (i: (typeof informes)[number]) => {
    if (downloadCSV(`informe-${i.id}-demo`, i.rows() as Record<string, unknown>[])) {
      registrarExportacion(`el informe «${i.titulo}»`);
      toast("exito", "Informe exportado", `${i.titulo} (CSV).`);
    } else toast("error", "El informe no tiene registros");
  };

  const [bajando, setBajando] = useState(false);
  const exportarEncuestas = async () => {
    setBajando(true);
    try {
      const r = await fetch("/api/funcionarios/encuestas", { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (r.status === 503) return toast("error", "Sin base de datos", "Las encuestas del portal se guardan en Supabase.");
      if (!r.ok) return toast("error", "No se pudo exportar", d.error);
      if (downloadCSV("encuestas-portal", d.filas)) {
        registrarExportacion("el informe «Encuestas del portal»");
        toast("exito", "Informe exportado", `${d.filas.length} encuestas (CSV).`);
      } else toast("error", "Todavía no hay encuestas enviadas");
    } finally {
      setBajando(false);
    }
  };

  return (
    <div>
      <PageHeader title="Reportes e informes" description="Descargue informes en CSV (separador punto y coma, compatible con Excel)." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {informes.map((i) => (
          <Card key={i.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between">
              <div className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><i.icon className="size-5" /></div>
              <span className="tabular text-xs text-ink-muted">{formatNumber(i.n)} filas</span>
            </div>
            <h2 className="mt-4 font-semibold">{i.titulo}</h2>
            <p className="mt-1 flex-1 text-sm text-ink-muted">{i.desc}</p>
            <Button variant="outline" className="mt-4 self-start" onClick={() => exportar(i)}><Download /> Exportar CSV</Button>
          </Card>
        ))}
        <Card className="flex flex-col p-5">
          <div className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><ClipboardList className="size-5" /></div>
          <h2 className="mt-4 font-semibold">Encuestas del portal</h2>
          <p className="mt-1 flex-1 text-sm text-ink-muted">Encuestas enviadas por los ciudadanos. Nombre y contacto solo de quienes autorizaron que los contacten.</p>
          <Button variant="outline" className="mt-4 self-start" loading={bajando} onClick={exportarEncuestas}><Download /> Exportar CSV</Button>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Vista previa: consolidado por comuna" description="Solo comunas con registros" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line bg-fog/60 text-left text-xs text-ink-muted">
                {["Comuna", "Hogares", "Personas", "Con plan", "Daños graves", "Kits", "Reportes", "Talleres", "Registros"].map((h, i) => <th key={h} className={`px-4 py-2.5 font-semibold ${i ? "text-right" : ""}`}>{h}</th>)}
              </tr>
            </thead>
            <tbody className="tabular divide-y divide-line">
              {porComuna.filter((c) => c.hogares_caracterizados + c.reportes_ciudadanos + c.talleres_realizados > 0).map((c) => (
                <tr key={c.comuna}>
                  <td className="px-4 py-2.5 font-medium">{c.comuna}</td>
                  {[c.hogares_caracterizados, c.personas_en_hogares, c.hogares_con_plan, c.hogares_con_danos_graves, c.kits_entregados, c.reportes_ciudadanos, c.talleres_realizados, c.ciudadanos_registrados].map((v, i) => <td key={i} className="px-4 py-2.5 text-right">{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
