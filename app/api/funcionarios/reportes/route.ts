import { NextResponse } from "next/server";
import { aReporte, urlsFotos } from "@/lib/reportes-servidor";
import { COLUMNAS_PANEL, contextoFuncionario } from "./contexto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const c = await contextoFuncionario(false);
  if ("error" in c) return c.error;
  const { data, error } = await c.db.from("reportes").select(COLUMNAS_PANEL).order("creado", { ascending: false }).limit(1000);
  if (error) {
    console.error("Reportes del panel:", error.message);
    return NextResponse.json({ error: "No pudimos cargar los reportes." }, { status: 500 });
  }
  const urls = await urlsFotos(c.db, data.filter((r) => r.foto_path).map((r) => r.foto_path));
  return NextResponse.json({ reportes: data.map((r) => aReporte(r, r.foto_path ? urls.get(r.foto_path) : undefined)) });
}
