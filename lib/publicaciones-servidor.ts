// Solo para el servidor: comunicados y guías educativas en Supabase
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Comunicado, Contenido } from "@/types";
import { bytesFoto } from "@/lib/reportes-servidor";

export const BUCKET_CONTENIDOS = "contenidos";

/** Fecha de hoy en Colombia (YYYY-MM-DD) */
export const hoyColombia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());

export const aComunicado = (r: Record<string, any>): Comunicado => ({
  id: r.id,
  titulo: r.titulo,
  mensaje: r.mensaje,
  categoria: r.categoria,
  fechaPublicacion: r.fecha_publicacion,
  audiencia: r.audiencia,
  estado: r.estado,
});

export const aContenido = (r: Record<string, any>): Contenido => ({
  id: r.id,
  titulo: r.titulo,
  descripcion: r.descripcion,
  cuerpo: r.cuerpo,
  categoriaId: r.categoria,
  imagen: r.imagen_url ?? undefined,
  enlace: r.enlace ?? undefined,
  descargable: r.descargable,
  publicado: r.publicado,
  fecha: r.fecha,
});

/**
 * Imagen de una guía: una foto nueva (dataURL) se sube a Storage y se guarda su dirección pública;
 * una dirección existente se conserva; vacío la quita.
 */
export async function imagenContenido(db: SupabaseClient, id: string, imagen?: string): Promise<string | null | { error: string }> {
  if (!imagen) return null;
  if (/^https:\/\//.test(imagen)) return imagen;
  const foto = bytesFoto(imagen);
  if (!foto) return { error: "La imagen no es válida o pesa demasiado." };
  const path = `${id}-${Date.now()}.${foto.ext}`;
  const { error } = await db.storage.from(BUCKET_CONTENIDOS).upload(path, foto.bytes, { contentType: foto.tipo });
  if (error) return { error: "No pudimos guardar la imagen." };
  return db.storage.from(BUCKET_CONTENIDOS).getPublicUrl(path).data.publicUrl;
}

/** Comunicado de la app → columnas de la tabla */
export const columnasComunicado = (d: Pick<Comunicado, "titulo" | "mensaje" | "categoria" | "audiencia" | "estado" | "fechaPublicacion">) => ({
  titulo: d.titulo,
  mensaje: d.mensaje,
  categoria: d.categoria,
  audiencia: d.audiencia,
  estado: d.estado,
  fecha_publicacion: d.fechaPublicacion,
});
