import { NextResponse } from "next/server";
import { contenidoSchema } from "@/lib/validations";
import { contextoFuncionario, fallaBD } from "@/lib/auth/contexto-funcionario";
import { aContenido, imagenContenido } from "@/lib/publicaciones-servidor";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

/** Edita la guía completa, o solo publica/despublica con { publicado } */
export async function PATCH(req: Request, { params }: Params) {
  const c = await contextoFuncionario("contenidos", true);
  if ("error" in c) return c.error;
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const autor = c.sesion.nombre;
  let cambios: Record<string, unknown>;

  if (body && Object.keys(body).length === 1 && typeof body.publicado === "boolean") {
    cambios = { publicado: body.publicado };
  } else {
    const d = contenidoSchema.safeParse(body);
    if (!d.success) return NextResponse.json({ error: d.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
    const imagen = await imagenContenido(c.db, id, d.data.imagen);
    if (imagen && typeof imagen === "object") return NextResponse.json(imagen, { status: 400 });
    cambios = {
      categoria: d.data.categoriaId,
      titulo: d.data.titulo,
      descripcion: d.data.descripcion,
      cuerpo: d.data.cuerpo,
      imagen_url: imagen,
      enlace: d.data.enlace || null,
      descargable: d.data.descargable,
      publicado: d.data.publicado,
    };
  }
  const { data, error } = await c.db
    .from("contenidos")
    .update({ ...cambios, actualizado_por: autor, actualizado: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return fallaBD("Editar contenido", error.message);
  if (!data) return NextResponse.json({ error: "La guía no existe." }, { status: 404 });
  return NextResponse.json({ contenido: aContenido(data) });
}

export async function DELETE(_req: Request, { params }: Params) {
  const c = await contextoFuncionario("contenidos", true);
  if ("error" in c) return c.error;
  const { id } = await params;
  const { error } = await c.db.from("contenidos").delete().eq("id", id);
  if (error) return fallaBD("Eliminar contenido", error.message);
  return NextResponse.json({ ok: true });
}
