import { NextResponse } from "next/server";
import { comunicadoSchema } from "@/lib/validations";
import { contextoFuncionario, fallaBD } from "@/lib/auth/contexto-funcionario";
import { aComunicado, columnasComunicado } from "@/lib/publicaciones-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const c = await contextoFuncionario("comunicaciones", false);
  if ("error" in c) return c.error;
  const { data, error } = await c.db.from("comunicados").select("*").order("fecha_publicacion", { ascending: false }).limit(500);
  if (error) return fallaBD("Comunicados", error.message);
  return NextResponse.json({ comunicados: data.map(aComunicado) });
}

export async function POST(req: Request) {
  const c = await contextoFuncionario("comunicaciones", true);
  if ("error" in c) return c.error;
  const d = comunicadoSchema.safeParse(await req.json().catch(() => null));
  if (!d.success) return NextResponse.json({ error: d.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  const autor = c.sesion.nombre;
  const { data, error } = await c.db
    .from("comunicados")
    .insert({ ...columnasComunicado(d.data), creado_por: autor, actualizado_por: autor })
    .select("*")
    .single();
  if (error) return fallaBD("Crear comunicado", error.message);
  return NextResponse.json({ comunicado: aComunicado(data) }, { status: 201 });
}

