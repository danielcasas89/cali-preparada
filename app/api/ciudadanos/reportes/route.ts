import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { reporteSchema } from "@/lib/validations";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { COOKIE_CIUDADANO, secretoSesion, verificarSesionCiudadano } from "@/lib/auth/token";
import { barriosSeed, comunasSeed } from "@/lib/data/catalogos";
import { BUCKET_FOTOS, aReporte, bytesFoto, urlsFotos } from "@/lib/reportes-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNAS = "*, reportes_historial(id, fecha, autor, estado_anterior, estado_nuevo, nota)";

async function contexto() {
  const db = supabaseServidor();
  const secreto = secretoSesion();
  if (!db || !secreto) return { error: NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 }) };
  const sesion = await verificarSesionCiudadano((await cookies()).get(COOKIE_CIUDADANO)?.value, secreto);
  if (!sesion) return { error: NextResponse.json({ error: "Tu sesión terminó. Ingresa de nuevo." }, { status: 401 }) };
  return { db, ciudadanoId: sesion.id };
}

/** Reportes del ciudadano de la sesión */
export async function GET() {
  const c = await contexto();
  if ("error" in c) return c.error;
  const { data, error } = await c.db.from("reportes").select(COLUMNAS).eq("ciudadano_id", c.ciudadanoId).order("creado", { ascending: false });
  if (error) {
    console.error("Listar reportes:", error.message);
    return NextResponse.json({ error: "No pudimos cargar tus reportes." }, { status: 500 });
  }
  const urls = await urlsFotos(c.db, data.filter((r) => r.foto_path).map((r) => r.foto_path));
  return NextResponse.json({ reportes: data.map((r) => aReporte(r, r.foto_path ? urls.get(r.foto_path) : undefined)) });
}

/** Nuevo reporte del ciudadano de la sesión */
export async function POST(req: Request) {
  const c = await contexto();
  if ("error" in c) return c.error;

  const datos = reporteSchema.safeParse(await req.json().catch(() => null));
  if (!datos.success) return NextResponse.json({ error: datos.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  const d = datos.data;
  const comuna = comunasSeed.find((x) => x.id === d.comunaId);
  const barrio = barriosSeed.find((x) => x.id === d.barrioId && x.comunaId === d.comunaId);
  if (!comuna || !barrio) return NextResponse.json({ error: "Elige una comuna y un barrio válidos." }, { status: 400 });
  const foto = d.foto ? bytesFoto(d.foto) : null;
  if (d.foto && !foto) return NextResponse.json({ error: "La foto no es válida o pesa demasiado." }, { status: 400 });

  const fecha = d.fecha.length === 10 ? `${d.fecha}T12:00:00-05:00` : d.fecha;
  const { data: r, error } = await c.db
    .from("reportes")
    .insert({
      ciudadano_id: c.ciudadanoId,
      tipo_riesgo: d.tipoRiesgoId,
      descripcion: d.descripcion,
      comuna: comuna.nombre,
      barrio: barrio.nombre,
      direccion: d.direccion,
      fecha_hecho: fecha,
      lat: comuna.lat,
      lng: comuna.lng,
    })
    .select("id")
    .single();
  if (error) {
    console.error("Crear reporte:", error.message);
    return NextResponse.json({ error: "No pudimos guardar el reporte. Intenta de nuevo." }, { status: 500 });
  }

  await c.db.from("reportes_historial").insert({ reporte_id: r.id, autor: "Portal ciudadano", estado_anterior: null, estado_nuevo: "recibido" });

  if (foto) {
    const path = `${r.id}.${foto.ext}`;
    const subida = await c.db.storage.from(BUCKET_FOTOS).upload(path, foto.bytes, { contentType: foto.tipo, upsert: true });
    if (subida.error) console.error("Foto del reporte:", subida.error.message);
    else await c.db.from("reportes").update({ foto_path: path }).eq("id", r.id);
  }

  const { data: completo } = await c.db.from("reportes").select(COLUMNAS).eq("id", r.id).single();
  const urls = completo?.foto_path ? await urlsFotos(c.db, [completo.foto_path]) : new Map<string, string>();
  return NextResponse.json({ reporte: aReporte(completo!, urls.get(completo?.foto_path)) }, { status: 201 });
}
