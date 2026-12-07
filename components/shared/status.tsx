import { Badge } from "@/components/ui/primitives";
import {
  ESTADOS_ACTIVIDAD,
  ESTADOS_CARACTERIZACION,
  ESTADOS_KIT,
  ESTADOS_REPORTE,
  type Tono,
} from "@/lib/data/constants";
import type { EstadoActividad, EstadoCaracterizacion, EstadoKit, EstadoReporte } from "@/types";

function make<T extends string>(list: { id: T; nombre: string; tono: Tono }[]) {
  return function StatusBadge({ estado, label }: { estado: T; label?: string }) {
    const e = list.find((x) => x.id === estado);
    return <Badge tono={e?.tono ?? "neutro"}>{label ?? e?.nombre ?? estado}</Badge>;
  };
}

export const EstadoReporteBadge = make<EstadoReporte>(ESTADOS_REPORTE);
export const EstadoHogarBadge = make<EstadoCaracterizacion>(ESTADOS_CARACTERIZACION);
export const EstadoKitBadge = make<EstadoKit>(ESTADOS_KIT);
export const EstadoActividadBadge = make<EstadoActividad>(ESTADOS_ACTIVIDAD);
