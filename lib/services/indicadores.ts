/** Cálculo de indicadores a partir de los datos (funciones puras) */
import { METAS } from "@/lib/data/constants";
import type { Actividad, Ciudadano, Comuna, Hogar, Kit, Reporte } from "@/types";

export interface Indicadores {
  hogares: number;
  hogaresCompletos: number;
  capacitados: number;
  kitsEntregados: number;
  kitsAsignados: number;
  jornadasMio: number;
  jornadasBulevares: number;
  alcance: number;
  reportes: number;
  reportesPendientes: number;
  ciudadanos: number;
}

export function calcularIndicadores(d: {
  hogares: Hogar[];
  actividades: Actividad[];
  kits: Kit[];
  reportes: Reporte[];
  ciudadanos: Ciudadano[];
}): Indicadores {
  const realizadas = d.actividades.filter((a) => a.estado === "realizada");
  return {
    hogares: d.hogares.filter((h) => h.estado !== "borrador").length,
    hogaresCompletos: d.hogares.filter((h) => h.estado === "verificada").length,
    capacitados: realizadas.filter((a) => a.tipoId === "taller").reduce((s, a) => s + a.participantes, 0),
    kitsEntregados: d.kits.filter((k) => k.estado === "entregado").length,
    kitsAsignados: d.kits.filter((k) => k.estado === "asignado").length,
    jornadasMio: realizadas.filter((a) => a.tipoId === "mio").length,
    jornadasBulevares: realizadas.filter((a) => a.tipoId === "bulevar" || a.tipoId === "centro_comercial").length,
    alcance: realizadas.reduce((s, a) => s + a.participantes, 0),
    reportes: d.reportes.length,
    reportesPendientes: d.reportes.filter((r) => r.estado === "recibido" || r.estado === "en_revision").length,
    ciudadanos: d.ciudadanos.length,
  };
}

export const componentes = (i: Indicadores) => [
  { id: "hogares", nombre: "Hogares caracterizados", valor: i.hogares, meta: METAS.hogares },
  { id: "capacitados", nombre: "Personas capacitadas", valor: i.capacitados, meta: METAS.capacitados },
  { id: "kits", nombre: "Kits entregados", valor: i.kitsEntregados, meta: METAS.kits },
  { id: "mio", nombre: "Jornadas en el MIO", valor: i.jornadasMio, meta: METAS.jornadasMio },
  { id: "bulevares", nombre: "Jornadas en bulevares y centros comerciales", valor: i.jornadasBulevares, meta: METAS.jornadasBulevares },
  { id: "alcance", nombre: "Alcance estimado (personas)", valor: i.alcance, meta: METAS.alcance },
];

export function hogaresPorComuna(hogares: Hogar[], comunas: Comuna[]) {
  return comunas
    .map((c) => ({ comuna: `C${c.numero}`, comunaId: c.id, nombre: c.nombre, hogares: hogares.filter((h) => h.comunaId === c.id && h.estado !== "borrador").length }))
    .filter((x) => x.hogares > 0)
    .sort((a, b) => b.hogares - a.hogares);
}

/** Inicio de semana (lunes) en formato YYYY-MM-DD */
function lunes(fecha: string) {
  const d = new Date(`${fecha.slice(0, 10)}T12:00:00`);
  const dia = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dia);
  return d.toISOString().slice(0, 10);
}

export function actividadesPorSemana(actividades: Actividad[], semanas = 12) {
  const realizadas = actividades.filter((a) => a.estado === "realizada");
  if (!realizadas.length) return [];
  const ultima = realizadas.reduce((m, a) => (a.fecha > m ? a.fecha : m), realizadas[0].fecha);
  const fin = new Date(`${lunes(ultima)}T12:00:00`);
  const out: { semana: string; inicio: string; talleres: number; jornadas: number }[] = [];
  for (let i = semanas - 1; i >= 0; i--) {
    const ini = new Date(fin);
    ini.setDate(fin.getDate() - i * 7);
    const key = ini.toISOString().slice(0, 10);
    const delaSemana = realizadas.filter((a) => lunes(a.fecha) === key);
    out.push({
      semana: ini.toLocaleDateString("es-CO", { day: "numeric", month: "short" }),
      inicio: key,
      talleres: delaSemana.filter((a) => a.tipoId === "taller").length,
      jornadas: delaSemana.filter((a) => a.tipoId !== "taller").length,
    });
  }
  return out;
}

export function conteoPor<T>(items: T[], key: (i: T) => string) {
  const m = new Map<string, number>();
  items.forEach((i) => m.set(key(i), (m.get(key(i)) ?? 0) + 1));
  return m;
}
