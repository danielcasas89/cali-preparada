import { NextResponse } from "next/server";
import { permisoReportes } from "@/lib/reportes-servidor";
import { contextoFuncionario } from "../reportes/contexto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Funcionarios activos que pueden gestionar reportes (para asignar responsable) */
export async function GET() {
  const c = await contextoFuncionario(false);
  if ("error" in c) return c.error;
  const { data, error } = await c.db.from("funcionarios").select("nombre, rol").eq("activo", true).order("nombre");
  if (error) return NextResponse.json({ error: "No pudimos cargar el equipo." }, { status: 500 });
  return NextResponse.json({ equipo: data.filter((f) => permisoReportes(f.rol) === "total").map((f) => f.nombre) });
}
