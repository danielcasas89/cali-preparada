// Solo para el servidor
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { COOKIE_FUNCIONARIO, secretoSesion, verificarSesion } from "@/lib/auth/token";
import { rolesSeed } from "@/lib/data/catalogos";
import type { ModuloKey } from "@/types";

/** Nivel del rol sobre un módulo, según los roles base */
export const permisoModulo = (rol: string, modulo: ModuloKey) => rolesSeed.find((r) => r.id === rol)?.permisos[modulo] ?? "ninguno";

/** Conexión y funcionario de la sesión, si su rol puede ver (o gestionar) el módulo */
export async function contextoFuncionario(modulo: ModuloKey, gestionar: boolean) {
  const db = supabaseServidor();
  const secreto = secretoSesion();
  if (!db || !secreto) return { error: NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 }) };
  const sesion = await verificarSesion((await cookies()).get(COOKIE_FUNCIONARIO)?.value, secreto);
  if (!sesion) return { error: NextResponse.json({ error: "Tu sesión terminó. Ingresa de nuevo." }, { status: 401 }) };
  const nivel = permisoModulo(sesion.rol, modulo);
  if (nivel === "ninguno" || (gestionar && nivel !== "total")) {
    return { error: NextResponse.json({ error: "Tu rol no tiene permiso para esta acción." }, { status: 403 }) };
  }
  return { db, sesion };
}

/** Respuesta genérica ante un error de la base */
export function fallaBD(donde: string, mensaje: string) {
  console.error(`${donde}:`, mensaje);
  return NextResponse.json({ error: "No pudimos guardar el cambio. Intenta de nuevo." }, { status: 500 });
}
