import { NextResponse } from "next/server";
import { z } from "zod";
import { TRANSICIONES_REPORTE } from "@/lib/data/constants";
import { aReporte, urlsFotos } from "@/lib/reportes-servidor";
import { COLUMNAS_PANEL, contextoFuncionario } from "../contexto";
import type { EstadoReporte } from "@/types";

export const runtime = "nodejs";

const ESTADOS = ["recibido", "en_revision", "validado", "en_gestion", "cerrado", "descartado"] as const;
const accionSchema = z.discriminatedUnion("accion", [
  z.object({ accion: z.literal("estado"), a: z.enum(ESTADOS), nota: z.string().trim().max(500).optional() }),
  z.object({ accion: z.literal("responsable"), responsable: z.string().trim().min(2).max(120) }),
  z.object({ accion: z.literal("observacion"), texto: z.string().trim().min(1).max(1000) }),
]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const c = await contextoFuncionario(true);
  if ("error" in c) return c.error;
  const { id } = await params;
  const datos = accionSchema.safeParse(await req.json().catch(() => null));
  if (!datos.success) return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  const d = datos.data;
  const autor = c.sesion.nombre;

  const { data: actual, error } = await c.db.from("reportes").select("id, estado, responsable").eq("id", id).maybeSingle();
  if (error) return falla(error.message);
  if (!actual) return NextResponse.json({ error: "El reporte no existe." }, { status: 404 });

  if (d.accion === "estado") {
    const de = actual.estado as EstadoReporte;
    if (!TRANSICIONES_REPORTE[de].includes(d.a)) return NextResponse.json({ error: "Ese cambio de estado no está permitido." }, { status: 409 });
    if (d.a === "descartado" && !d.nota) return NextResponse.json({ error: "Escribe el motivo del descarte." }, { status: 400 });
    // Solo cambia si nadie lo movió entretanto
    const { data: movido, error: e1 } = await c.db
      .from("reportes")
      .update({ estado: d.a, responsable: actual.responsable ?? autor, actualizado: new Date().toISOString() })
      .eq("id", id)
      .eq("estado", de)
      .select("id");
    if (e1) return falla(e1.message);
    if (!movido?.length) return NextResponse.json({ error: "Otro funcionario cambió este reporte. Recarga para ver su estado." }, { status: 409 });
    const { error: e2 } = await c.db.from("reportes_historial").insert({ reporte_id: id, autor, estado_anterior: de, estado_nuevo: d.a, nota: d.nota || null });
    if (e2) return falla(e2.message);
  } else if (d.accion === "responsable") {
    const { error: e1 } = await c.db.from("reportes").update({ responsable: d.responsable, actualizado: new Date().toISOString() }).eq("id", id);
    if (e1) return falla(e1.message);
  } else {
    const { error: e1 } = await c.db.from("reportes_observaciones").insert({ reporte_id: id, autor, texto: d.texto });
    if (e1) return falla(e1.message);
  }

  const { data: r, error: e3 } = await c.db.from("reportes").select(COLUMNAS_PANEL).eq("id", id).single();
  if (e3) return falla(e3.message);
  const urls = r.foto_path ? await urlsFotos(c.db, [r.foto_path]) : new Map<string, string>();
  return NextResponse.json({ reporte: aReporte(r, r.foto_path ? urls.get(r.foto_path) : undefined) });
}

function falla(mensaje: string) {
  console.error("Gestión de reporte:", mensaje);
  return NextResponse.json({ error: "No pudimos guardar el cambio. Intenta de nuevo." }, { status: 500 });
}
