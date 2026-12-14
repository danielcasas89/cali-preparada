import { NextResponse } from "next/server";
import { contenidoSchema } from "@/lib/validations";
import { contextoFuncionario, fallaBD } from "@/lib/auth/contexto-funcionario";
import { aContenido, hoyColombia, imagenContenido } from "@/lib/publicaciones-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const c = await contextoFuncionario("contenidos", false);
  if ("error" in c) return c.error;
  const { data, error } = await c.db.from("contenidos").select("*").order("fecha", { ascending: false });
  if (error) return fallaBD("Contenidos", error.message);
  return NextResponse.json({ contenidos: data.map(aContenido) });
}

export async function POST(req: Request) {
  const c = await contextoFuncionario("contenidos", true);
  if ("error" in c) return c.error;
  const d = contenidoSchema.safeParse(await req.json().catch(() => null));
  if (!d.success) return NextResponse.json({ error: d.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  const id = crypto.randomUUID();
  const imagen = await imagenContenido(c.db, id, d.data.imagen);
  if (imagen && typeof imagen === "object") return NextResponse.json(imagen, { status: 400 });
  const autor = c.sesion.nombre;
  const { data, error } = await c.db
    .from("contenidos")
    .insert({
      id,
      categoria: d.data.categoriaId,
      titulo: d.data.titulo,
      descripcion: d.data.descripcion,
      cuerpo: d.data.cuerpo,
      imagen_url: imagen,
      enlace: d.data.enlace || null,
      descargable: d.data.descargable,
      publicado: d.data.publicado,
      fecha: hoyColombia(),
      creado_por: autor,
      actualizado_por: autor,
    })
    .select("*")
    .single();
  if (error) return fallaBD("Crear contenido", error.message);
  return NextResponse.json({ contenido: aContenido(data) }, { status: 201 });
}
