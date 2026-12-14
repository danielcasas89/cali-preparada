import { NextResponse } from "next/server";
import { recuperarSchema } from "@/lib/validations";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { VIGENCIA_ENLACE_MIN, hashToken, nuevoToken } from "@/lib/auth/ciudadanos";
import { correoConfigurado, enviarCorreo } from "@/lib/correo";

export const runtime = "nodejs";

/** Entre dos solicitudes para el mismo correo deben pasar al menos 2 minutos */
const ESPERA_ENTRE_SOLICITUDES_MS = 2 * 60 * 1000;

// Siempre la misma respuesta, exista o no la cuenta, para no revelar qué correos están registrados
const RESPUESTA = { ok: true };

export async function POST(req: Request) {
  const db = supabaseServidor();
  if (!db || !correoConfigurado()) {
    return NextResponse.json({ error: "La recuperación de contraseña aún no está disponible. Intenta más tarde." }, { status: 503 });
  }
  const datos = recuperarSchema.safeParse(await req.json().catch(() => null));
  if (!datos.success) return NextResponse.json({ error: "Escribe un correo electrónico válido." }, { status: 400 });
  const email = datos.data.email.toLowerCase();

  try {
    const { data: c, error } = await db.from("ciudadanos").select("id, nombres, email, reset_creado").eq("email", email).maybeSingle();
    if (error) throw error;
    if (!c) return NextResponse.json(RESPUESTA);
    if (c.reset_creado && Date.now() - new Date(c.reset_creado).getTime() < ESPERA_ENTRE_SOLICITUDES_MS) return NextResponse.json(RESPUESTA);

    const token = nuevoToken();
    const ahora = new Date();
    const { error: e2 } = await db
      .from("ciudadanos")
      .update({ reset_hash: await hashToken(token), reset_expira: new Date(ahora.getTime() + VIGENCIA_ENLACE_MIN * 60_000).toISOString(), reset_creado: ahora.toISOString() })
      .eq("id", c.id);
    if (e2) throw e2;

    const base = process.env.APP_URL ?? new URL(req.url).origin;
    const enlace = `${base}/portal-ciudadano/restablecer?token=${token}`;
    await enviarCorreo(
      c.email,
      "Restablece tu contraseña de Cali Preparada",
      `<div style="font-family:Arial,sans-serif;color:#1B2733;max-width:480px">
        <h2 style="color:#004884">Hola, ${escapar(c.nombres)}</h2>
        <p>Recibimos una solicitud para cambiar la contraseña de tu cuenta en Cali Preparada.</p>
        <p><a href="${enlace}" style="display:inline-block;background:#004884;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Crear nueva contraseña</a></p>
        <p style="font-size:13px;color:#5B6B7F">El enlace vence en ${VIGENCIA_ENLACE_MIN} minutos y solo sirve una vez. Si no pediste este cambio, ignora este correo: tu contraseña sigue igual.</p>
      </div>`,
      `Hola, ${c.nombres}. Para crear una nueva contraseña de Cali Preparada abre este enlace (vence en ${VIGENCIA_ENLACE_MIN} minutos): ${enlace}\nSi no pediste este cambio, ignora este correo.`,
    );
  } catch (e) {
    console.error("Recuperar contraseña:", e);
    return NextResponse.json({ error: "No pudimos enviar el correo. Intenta de nuevo en unos minutos." }, { status: 500 });
  }
  return NextResponse.json(RESPUESTA);
}

function escapar(t: string) {
  return t.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}
