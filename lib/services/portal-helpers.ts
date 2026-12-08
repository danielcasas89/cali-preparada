import type { Comunicado, KitChecklist, PlanFamiliar } from "@/types";
import { KIT_ITEMS } from "@/lib/data/constants";
import { todayISO } from "@/lib/utils";

/** Comunicados publicados visibles para un ciudadano (generales o de su comuna) */
export function comunicadosVisibles(comunicados: Comunicado[], comunaId?: string) {
  const hoy = todayISO();
  return comunicados
    .filter((c) => c.estado === "publicado" && c.fechaPublicacion <= hoy && (c.audiencia === "todos" || c.audiencia === comunaId))
    .sort((a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion));
}

export function avanceKit(checklist?: KitChecklist | null) {
  if (!checklist) return 0;
  const disponibles = KIT_ITEMS.filter((i) => checklist.items[i.id]).length;
  return Math.round((disponibles / KIT_ITEMS.length) * 100);
}

/** Días desde la última revisión del kit; se recomienda revisar cada 90 días (parámetro de demostración) */
export const DIAS_REVISION_KIT = 90;
export function estadoRevisionKit(checklist?: KitChecklist | null) {
  if (!checklist?.ultimaRevision) return { dias: null as number | null, vencida: true };
  const dias = Math.floor((Date.now() - new Date(checklist.ultimaRevision).getTime()) / 86400000);
  return { dias, vencida: dias >= DIAS_REVISION_KIT, proxima: DIAS_REVISION_KIT - dias };
}

/** Comunicados visibles publicados en los últimos días (se marcan como nuevos) */
export function comunicadosRecientes(comunicados: Comunicado[], comunaId?: string, dias = 15) {
  const limite = new Date(Date.now() - dias * 86400000).toISOString().slice(0, 10);
  return comunicadosVisibles(comunicados, comunaId).filter((c) => c.fechaPublicacion >= limite);
}

/** Pasos del plan familiar, en el orden en que se recomienda diligenciarlos */
export const PASOS_PLAN: {
  id: string;
  titulo: string;
  ayuda: string;
  campo: string;
  minutos: number;
  completo: (p: PlanFamiliar) => boolean;
  resumen: (p: PlanFamiliar) => string;
}[] = [
  { id: "direccion", titulo: "Dirección del hogar", ayuda: "Dónde vive su familia", campo: "direccion", minutos: 1, completo: (p) => !!p.direccion, resumen: (p) => p.direccion },
  { id: "integrantes", titulo: "Integrantes", ayuda: "Cuántas personas viven en el hogar", campo: "integrantes", minutos: 1, completo: (p) => p.integrantes > 0, resumen: (p) => `${p.integrantes} ${p.integrantes === 1 ? "persona" : "personas"}` },
  { id: "apoyo", titulo: "Personas con apoyo especial", ayuda: "Niños pequeños, personas mayores, con discapacidad o gestantes", campo: "apoyoEspecial", minutos: 1, completo: (p) => !!p.apoyoEspecial, resumen: (p) => p.apoyoEspecial ?? "" },
  { id: "contacto", titulo: "Contacto principal", ayuda: "A quién llamar primero", campo: "contactoPrincipal.nombre", minutos: 1, completo: (p) => !!p.contactoPrincipal.nombre && !!p.contactoPrincipal.telefono, resumen: (p) => p.contactoPrincipal.nombre },
  { id: "alterno", titulo: "Contacto alternativo", ayuda: "Por si no logra comunicarse con el principal", campo: "contactoAlterno.nombre", minutos: 1, completo: (p) => !!p.contactoAlterno.nombre && !!p.contactoAlterno.telefono, resumen: (p) => p.contactoAlterno.nombre },
  { id: "punto-barrio", titulo: "Punto de encuentro en el barrio", ayuda: "Un lugar abierto y cercano para reunirse", campo: "puntoEncuentroBarrio", minutos: 1, completo: (p) => !!p.puntoEncuentroBarrio, resumen: (p) => p.puntoEncuentroBarrio },
  { id: "punto-externo", titulo: "Punto de encuentro fuera del barrio", ayuda: "Si no pueden volver a casa, por ejemplo donde un familiar", campo: "puntoEncuentroExterno", minutos: 1, completo: (p) => !!p.puntoEncuentroExterno, resumen: (p) => p.puntoEncuentroExterno },
  { id: "ruta", titulo: "Ruta de evacuación", ayuda: "El recorrido desde su vivienda hasta un lugar seguro", campo: "rutaEvacuacion", minutos: 3, completo: (p) => !!p.rutaEvacuacion, resumen: (p) => p.rutaEvacuacion },
];
