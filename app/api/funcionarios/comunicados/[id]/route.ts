import { NextResponse } from "next/server";
import { comunicadoSchema } from "@/lib/validations";
import { contextoFuncionario, fallaBD } from "@/lib/auth/contexto-funcionario";
import { aComunicado, columnasComunicado } from "@/lib/publicaciones-servidor";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const c = await contextoFuncionario("comunicaciones", true);
  if ("error" in c) return c.error;
  const { id } = await params;
  const d = comunicadoSchema.safeParse(await req.json().catch(() => null));
  if (!d.success) return NextResponse.json({ error: d.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  const { data, error } = await c.db
    .from("comunicados")
    .update({ ...columnasComunicado(d.data), actualizado_por: c.sesion.nombre, actualizado: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return fallaBD("Editar comunicado", error.message);
  if (!data) return NextResponse.json({ error: "El comunicado no existe." }, { status: 404 });
  return NextResponse.json({ comunicado: aComunicado(data) });
}

export async function DELETE(_req: Request, { params }: Params) {
  const c = await contextoFuncionario("comunicaciones", true);
  if ("error" in c) return c.error;
  const { id } = await params;
  const { error } = await c.db.from("comunicados").delete().eq("id", id);
  if (error) return fallaBD("Eliminar comunicado", error.message);
  return NextResponse.json({ ok: true });
}
