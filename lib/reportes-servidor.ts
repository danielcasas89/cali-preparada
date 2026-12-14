// Solo para el servidor: reportes ciudadanos en Supabase
import type { SupabaseClient } from "@supabase/supabase-js";
import { barriosSeed, comunasSeed, rolesSeed } from "@/lib/data/catalogos";
import type { EstadoReporte, Reporte } from "@/types";

export const BUCKET_FOTOS = "reportes";
const VIGENCIA_FOTO_S = 60 * 60;

/** Fila de `reportes` (con su historial y, para funcionarios, sus observaciones) → Reporte de la app */
export function aReporte(r: Record<string, any>, fotoUrl?: string): Reporte {
  const comuna = comunasSeed.find((c) => c.nombre === r.comuna);
  const barrio = barriosSeed.find((b) => b.nombre === r.barrio && b.comunaId === comuna?.id);
  return {
    id: r.id,
    radicado: r.radicado,
    tipoRiesgoId: r.tipo_riesgo,
    descripcion: r.descripcion,
    comunaId: comuna?.id ?? "",
    barrioId: barrio?.id ?? "",
    direccion: r.direccion,
    foto: fotoUrl,
    fecha: r.fecha_hecho,
    estado: r.estado as EstadoReporte,
    ciudadanoId: r.ciudadano_id ?? undefined,
    reportante: r.ciudadanos ? { nombre: `${r.ciudadanos.nombres} ${r.ciudadanos.apellidos}`, telefono: r.ciudadanos.telefono, email: r.ciudadanos.email } : undefined,
    responsable: r.responsable ?? undefined,
    observaciones: ((r.reportes_observaciones ?? []) as Record<string, any>[])
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((o) => ({ id: o.id, fecha: o.fecha, autor: o.autor, texto: o.texto })),
    historial: ((r.reportes_historial ?? []) as Record<string, any>[])
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((h) => ({ id: h.id, fecha: h.fecha, autor: h.autor, de: h.estado_anterior, a: h.estado_nuevo, nota: h.nota ?? undefined })),
    lat: r.lat ?? comuna?.lat ?? 3.4372,
    lng: r.lng ?? comuna?.lng ?? -76.5225,
    ubicacionPrecisa: !!r.ubicacion_precisa,
  };
}

/** Enlaces temporales para ver las fotos privadas */
export async function urlsFotos(db: SupabaseClient, paths: string[]) {
  if (!paths.length) return new Map<string, string>();
  const { data } = await db.storage.from(BUCKET_FOTOS).createSignedUrls(paths, VIGENCIA_FOTO_S);
  return new Map<string, string>((data ?? []).filter((d) => d.path && d.signedUrl).map((d) => [d.path!, d.signedUrl as string] as [string, string]));
}

/** Convierte la foto en dataURL (JPEG comprimido en el navegador) a bytes. null si no es válida. */
export function bytesFoto(dataUrl: string) {
  const m = dataUrl.match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
  if (!m) return null;
  const bytes = Buffer.from(m[2], "base64");
  return bytes.length <= 3 * 1024 * 1024 ? { bytes, tipo: `image/${m[1]}`, ext: m[1] === "jpeg" ? "jpg" : m[1] } : null;
}

/** Nivel del rol sobre el módulo de reportes, según los roles base */
export function permisoReportes(rol: string) {
  return rolesSeed.find((r) => r.id === rol)?.permisos.reportes ?? "ninguno";
}

/** ¿El punto cae dentro de Santiago de Cali (zona urbana y rural)? */
export const dentroDeCali = (lat?: number, lng?: number) =>
  lat !== undefined && lng !== undefined && lat >= 3.25 && lat <= 3.62 && lng >= -76.75 && lng <= -76.42;
