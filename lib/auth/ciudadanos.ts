// Solo para el servidor (rutas de la API)
import bcrypt from "bcryptjs";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { barriosSeed, comunasSeed } from "@/lib/data/catalogos";
import type { Ciudadano, TipoDocumento } from "@/types";

/** Costo de bcrypt para las contraseñas de ciudadanos */
export const COSTO_HASH = 10;

export const cifrarContrasena = (contrasena: string) => bcrypt.hash(contrasena, COSTO_HASH);

/**
 * Busca al ciudadano por correo en la tabla `ciudadanos` y compara la contraseña con su hash.
 * Devuelve null si no existe, no tiene contraseña o no coincide; "sin-bd" si Supabase no está configurado.
 */
export async function validarCiudadano(email: string, contrasena: string): Promise<Ciudadano | null | "sin-bd"> {
  const db = supabaseServidor();
  if (!db) return "sin-bd";

  const { data, error } = await db.from("ciudadanos").select(`${COLUMNAS}, clave_hash`).eq("email", email).maybeSingle();
  if (error) throw error;
  if (!data?.clave_hash || !(await bcrypt.compare(contrasena, data.clave_hash))) return null;
  return aCiudadano(data);
}

/** Datos del ciudadano por su id (para restaurar la sesión). null si no existe; "sin-bd" sin Supabase. */
export async function buscarCiudadano(id: string): Promise<Ciudadano | null | "sin-bd"> {
  const db = supabaseServidor();
  if (!db) return "sin-bd";
  const { data, error } = await db.from("ciudadanos").select(COLUMNAS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? aCiudadano(data) : null;
}

const COLUMNAS = "id, tipo_documento, numero_documento, nombres, apellidos, telefono, email, comuna, barrio, direccion, autoriza_datos, acepta_terminos, fecha_registro, numero_sorteo";

// En la base se guardan comuna y barrio por nombre; la app trabaja con sus identificadores
function aCiudadano(d: Record<string, any>): Ciudadano {
  const comuna = comunasSeed.find((c) => c.nombre === d.comuna);
  const barrio = barriosSeed.find((b) => b.nombre === d.barrio && b.comunaId === comuna?.id);
  return {
    id: d.id,
    tipoDocumento: d.tipo_documento as TipoDocumento,
    numeroDocumento: d.numero_documento,
    nombres: d.nombres,
    apellidos: d.apellidos,
    telefono: d.telefono,
    email: d.email,
    comunaId: comuna?.id ?? "",
    barrioId: barrio?.id ?? "",
    direccion: d.direccion,
    autorizaDatos: d.autoriza_datos,
    aceptaTerminos: d.acepta_terminos,
    fechaRegistro: d.fecha_registro,
    numeroSorteo: d.numero_sorteo ?? undefined,
  };
}

/** Vigencia del enlace para restablecer la contraseña */
export const VIGENCIA_ENLACE_MIN = 60;

/** Hash SHA-256 en hexadecimal: en la base nunca queda el enlace tal cual */
export async function hashToken(token: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function nuevoToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Buffer.from(bytes).toString("base64url");
}

/** Número del sorteo del ciudadano; lo asigna si aún no tiene. null si se agotaron. */
export async function numeroSorteo(id: string): Promise<string | null> {
  const db = supabaseServidor();
  if (!db) return null;
  const { data, error } = await db.rpc("asignar_numero_sorteo", { p_ciudadano: id });
  if (error) {
    console.error("Número del sorteo:", error.message);
    return null;
  }
  return (data as string | null) ?? null;
}
