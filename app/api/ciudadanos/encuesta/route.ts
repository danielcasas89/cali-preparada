import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { COOKIE_CIUDADANO, secretoSesion, verificarSesionCiudadano } from "@/lib/auth/token";
import { limpiarRespuestas, PASOS_ENCUESTA } from "@/lib/data/encuesta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNAS = "respuestas, autoriza_datos, autoriza_sensibles, autoriza_contacto, paso, completa, completada";

async function contexto() {
  const db = supabaseServidor();
  const secreto = secretoSesion();
  if (!db || !secreto) return { error: NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 }) };
  const sesion = await verificarSesionCiudadano((await cookies()).get(COOKIE_CIUDADANO)?.value, secreto);
  if (!sesion) return { error: NextResponse.json({ error: "Tu sesión terminó. Ingresa de nuevo." }, { status: 401 }) };
  return { db, id: sesion.id };
}

const aEncuesta = (r: Record<string, any> | null) =>
  r && {
    respuestas: r.respuestas ?? {},
    autorizaciones: { datos: r.autoriza_datos, sensibles: r.autoriza_sensibles, contacto: r.autoriza_contacto },
    paso: r.paso,
    completa: r.completa,
    completada: r.completada,
  };

/** Encuesta (borrador o completa) del ciudadano de la sesión */
export async function GET() {
  const c = await contexto();
  if ("error" in c) return c.error;
  const { data, error } = await c.db.from("encuestas_ciudadanos").select(COLUMNAS).eq("ciudadano_id", c.id).maybeSingle();
  if (error) {
    console.error("Encuesta:", error.message);
    return NextResponse.json({ error: "No pudimos cargar la encuesta." }, { status: 500 });
  }
  return NextResponse.json({ encuesta: aEncuesta(data) });
}

/** Guarda el avance o envía la encuesta ({ completa: true }) */
export async function PUT(req: Request) {
  const c = await contexto();
  if ("error" in c) return c.error;
  const body = await req.json().catch(() => null);
  const a = body?.autorizaciones ?? {};
  if (a.datos !== true) return NextResponse.json({ error: "Necesitamos tu autorización para guardar las respuestas." }, { status: 400 });

  const { data: previa } = await c.db.from("encuestas_ciudadanos").select("completa").eq("ciudadano_id", c.id).maybeSingle();
  if (previa?.completa) return NextResponse.json({ error: "Ya enviaste esta encuesta. ¡Gracias!" }, { status: 409 });

  const sensibles = a.sensibles === true;
  const completa = body?.completa === true;
  const ahora = new Date().toISOString();
  const paso = Math.min(Math.max(Number.parseInt(body?.paso, 10) || 0, 0), PASOS_ENCUESTA.length);
  const { data, error } = await c.db
    .from("encuestas_ciudadanos")
    .upsert({
      ciudadano_id: c.id,
      respuestas: limpiarRespuestas(body?.respuestas, sensibles),
      autoriza_datos: true,
      autoriza_sensibles: sensibles,
      autoriza_contacto: a.contacto === true,
      paso,
      completa,
      actualizado: ahora,
      completada: completa ? ahora : null,
    })
    .select(COLUMNAS)
    .single();
  if (error) {
    console.error("Guardar encuesta:", error.message);
    return NextResponse.json({ error: "No pudimos guardar. Intenta de nuevo." }, { status: 500 });
  }
  return NextResponse.json({ encuesta: aEncuesta(data) });
}
