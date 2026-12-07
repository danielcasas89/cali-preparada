import type { Comunicado, KitChecklist } from "@/types";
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
