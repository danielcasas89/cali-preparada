import { NextResponse } from "next/server";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { aComunicado, aContenido, hoyColombia } from "@/lib/publicaciones-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Guías y comunicados publicados, para el portal ciudadano */
export async function GET() {
  const db = supabaseServidor();
  if (!db) return NextResponse.json({ error: "Sin configurar" }, { status: 503 });
  const [contenidos, comunicados] = await Promise.all([
    db.from("contenidos").select("*").eq("publicado", true).order("fecha", { ascending: false }),
    db.from("comunicados").select("*").eq("estado", "publicado").lte("fecha_publicacion", hoyColombia()).order("fecha_publicacion", { ascending: false }).limit(100),
  ]);
  if (contenidos.error || comunicados.error) {
    console.error("Publicaciones:", contenidos.error?.message ?? comunicados.error?.message);
    return NextResponse.json({ error: "No pudimos cargar las publicaciones." }, { status: 500 });
  }
  return NextResponse.json({ contenidos: contenidos.data.map(aContenido), comunicados: comunicados.data.map(aComunicado) });
}
