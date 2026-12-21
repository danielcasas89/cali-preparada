import { NextResponse } from "next/server";
import { contextoFuncionario } from "@/lib/auth/contexto-funcionario";
import { respuestasPlanas, type Respuestas } from "@/lib/data/encuesta";
import { formatDateTime } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Encuestas enviadas desde el portal, en filas para el CSV */
export async function GET() {
  const c = await contextoFuncionario("informes", false);
  if ("error" in c) return c.error;
  const { data, error } = await c.db
    .from("encuestas_ciudadanos")
    .select("respuestas, autoriza_sensibles, autoriza_contacto, completada, ciudadanos(nombres, apellidos, telefono, email, comuna, barrio)")
    .eq("completa", true)
    .order("completada", { ascending: false });
  if (error) {
    console.error("Encuestas:", error.message);
    return NextResponse.json({ error: "No pudimos cargar las encuestas." }, { status: 500 });
  }
  const filas = (data ?? []).map((e: Record<string, any>) => {
    const ci = e.ciudadanos ?? {};
    const contacto = e.autoriza_contacto;
    return {
      enviada: formatDateTime(e.completada),
      comuna: ci.comuna ?? "",
      barrio: ci.barrio ?? "",
      autoriza_contacto: contacto ? "Sí" : "No",
      autoriza_datos_sensibles: e.autoriza_sensibles ? "Sí" : "No",
      nombre: contacto ? `${ci.nombres ?? ""} ${ci.apellidos ?? ""}`.trim() : "",
      telefono: contacto ? ci.telefono ?? "" : "",
      correo: contacto ? ci.email ?? "" : "",
      ...respuestasPlanas(e.respuestas as Respuestas),
    };
  });
  return NextResponse.json({ filas });
}
