import { NextResponse } from "next/server";
import { supabaseServidor } from "@/lib/supabase/servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Verifica por cédula exacta si alguien es encuestador activo del proyecto */
export async function GET(req: Request) {
  const db = supabaseServidor();
  if (!db) return NextResponse.json({ error: "La verificación no está disponible en este momento." }, { status: 503 });
  const cedula = (new URL(req.url).searchParams.get("cc") ?? "").replace(/\D/g, "");
  if (cedula.length < 5 || cedula.length > 12) return NextResponse.json({ error: "Escribe una cédula válida, solo números." }, { status: 400 });

  const { data, error } = await db.from("encuestadores").select("nombre, rol, foto_path").eq("cedula", cedula).eq("activo", true).maybeSingle();
  if (error) {
    console.error("Verificar encuestador:", error.message);
    return NextResponse.json({ error: "No pudimos verificar en este momento. Intenta de nuevo." }, { status: 500 });
  }
  if (!data) {
    await espera(500); // frena búsquedas masivas de cédulas
    return NextResponse.json({ encontrado: false });
  }
  const foto = data.foto_path ? (await db.storage.from("encuestadores").createSignedUrl(data.foto_path, 600)).data?.signedUrl : undefined;
  return NextResponse.json(
    { encontrado: true, nombre: data.nombre, rol: data.rol, ultimos: cedula.slice(-4), foto },
    { headers: { "Cache-Control": "no-store" } },
  );
}
