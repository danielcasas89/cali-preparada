import { NextResponse } from "next/server";
import { restablecerSchema } from "@/lib/validations";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { cifrarContrasena, hashToken } from "@/lib/auth/ciudadanos";

export const runtime = "nodejs";

const ENLACE_INVALIDO = "El enlace no es válido o ya venció. Pide uno nuevo.";

export async function POST(req: Request) {
  const db = supabaseServidor();
  if (!db) return NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 });

  const body = await req.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  const datos = restablecerSchema.safeParse(body);
  if (!datos.success) return NextResponse.json({ error: datos.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  if (token.length < 20) return NextResponse.json({ error: ENLACE_INVALIDO }, { status: 400 });

  try {
    const { data: c, error } = await db.from("ciudadanos").select("id, reset_expira").eq("reset_hash", await hashToken(token)).maybeSingle();
    if (error) throw error;
    if (!c || !c.reset_expira || new Date(c.reset_expira).getTime() < Date.now()) return NextResponse.json({ error: ENLACE_INVALIDO }, { status: 400 });

    // El enlace sirve una sola vez
    const { error: e2 } = await db
      .from("ciudadanos")
      .update({ clave_hash: await cifrarContrasena(datos.data.contrasena), reset_hash: null, reset_expira: null })
      .eq("id", c.id);
    if (e2) throw e2;
  } catch (e) {
    console.error("Restablecer contraseña:", e);
    return NextResponse.json({ error: "No pudimos cambiar la contraseña. Intenta de nuevo." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
