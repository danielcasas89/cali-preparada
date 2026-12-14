import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { reporteSchema } from "@/lib/validations";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { COOKIE_CIUDADANO, secretoSesion, verificarSesionCiudadano } from "@/lib/auth/token";
import { barriosSeed, comunasSeed } from "@/lib/data/catalogos";
import { BUCKET_FOTOS, aReporte, bytesFoto, dentroDeCali, urlsFotos } from "@/lib/reportes-servidor";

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
      // GPS del ciudadano si está dentro de Cali; si no, el centro de la comuna
      ...(dentroDeCali(d.lat, d.lng) ? { lat: d.lat, lng: d.lng, ubicacion_precisa: true } : { lat: comuna.lat, lng: comuna.lng, ubicacion_precisa: false }),
    })
    .select("*")
    .single();
  if (error) {
    console.error("Crear reporte:", error.message);
    return NextResponse.json({ error: "No pudimos guardar el reporte. Intenta de nuevo." }, { status: 500 });
  }

  // Historial y foto en paralelo para responder rápido
  const historial = { reporte_id: r.id, autor: "Portal ciudadano", estado_anterior: null, estado_nuevo: "recibido" };
  const [h] = await Promise.all([
    c.db.from("reportes_historial").insert(historial).select("id, fecha, autor, estado_anterior, estado_nuevo, nota").single(),
    foto ? guardarFoto(c.db, r.id, foto) : null,
  ]);
  if (h.error) console.error("Historial del reporte:", h.error.message);

  return NextResponse.json({ reporte: aReporte({ ...r, reportes_historial: h.data ? [h.data] : [] }) }, { status: 201 });
}

async function guardarFoto(db: NonNullable<ReturnType<typeof supabaseServidor>>, id: string, foto: NonNullable<ReturnType<typeof bytesFoto>>) {
  const path = `${id}.${foto.ext}`;
  const subida = await db.storage.from(BUCKET_FOTOS).upload(path, foto.bytes, { contentType: foto.tipo, upsert: true });
  if (subida.error) return console.error("Foto del reporte:", subida.error.message);
  const { error } = await db.from("reportes").update({ foto_path: path }).eq("id", id);
  if (error) console.error("Ruta de la foto:", error.message);
}
