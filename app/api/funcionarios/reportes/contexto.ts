import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { COOKIE_FUNCIONARIO, secretoSesion, verificarSesion } from "@/lib/auth/token";
import { permisoReportes } from "@/lib/reportes-servidor";

export const COLUMNAS_PANEL =
  "*, reportes_historial(id, fecha, autor, estado_anterior, estado_nuevo, nota), reportes_observaciones(id, fecha, autor, texto), ciudadanos(nombres, apellidos, telefono, email)";

/** Conexión y funcionario de la sesión, si su rol puede ver (o gestionar) reportes */
export async function contextoFuncionario(gestionar: boolean) {
  const db = supabaseServidor();
  const secreto = secretoSesion();
  if (!db || !secreto) return { error: NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 }) };
  const sesion = await verificarSesion((await cookies()).get(COOKIE_FUNCIONARIO)?.value, secreto);
  if (!sesion) return { error: NextResponse.json({ error: "Tu sesión terminó. Ingresa de nuevo." }, { status: 401 }) };
  const nivel = permisoReportes(sesion.rol);
  if (nivel === "ninguno" || (gestionar && nivel !== "total")) {
    return { error: NextResponse.json({ error: "Tu rol no tiene permiso para esta acción." }, { status: 403 }) };
  }
  return { db, sesion };
}
