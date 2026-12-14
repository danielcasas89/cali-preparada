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

  const { data, error } = await db
    .from("ciudadanos")
    .select("id, tipo_documento, numero_documento, nombres, apellidos, telefono, email, comuna, barrio, direccion, autoriza_datos, acepta_terminos, fecha_registro, clave_hash")
    .eq("email", email)
    .maybeSingle();
  if (error) throw error;
  if (!data?.clave_hash || !(await bcrypt.compare(contrasena, data.clave_hash))) return null;

  // En la base se guardan comuna y barrio por nombre; la app trabaja con sus identificadores
  const comuna = comunasSeed.find((c) => c.nombre === data.comuna);
  const barrio = barriosSeed.find((b) => b.nombre === data.barrio && b.comunaId === comuna?.id);
  return {
    id: data.id,
    tipoDocumento: data.tipo_documento as TipoDocumento,
    numeroDocumento: data.numero_documento,
    nombres: data.nombres,
    apellidos: data.apellidos,
    telefono: data.telefono,
    email: data.email,
    comunaId: comuna?.id ?? "",
    barrioId: barrio?.id ?? "",
    direccion: data.direccion,
    autorizaDatos: data.autoriza_datos,
    aceptaTerminos: data.acepta_terminos,
    fechaRegistro: data.fecha_registro,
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
