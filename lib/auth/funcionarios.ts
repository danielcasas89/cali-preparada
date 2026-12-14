// Solo para el servidor (rutas de la API)
import bcrypt from "bcryptjs";
import { supabaseServidor } from "@/lib/supabase/servidor";

export interface CuentaFuncionario {
  id: string;
  email: string;
  nombre: string;
  cargo: string;
  rol: string;
}

/**
 * Busca al funcionario en la tabla `funcionarios` y compara la contraseña con su hash bcrypt
 * (creado en Supabase con extensions.crypt(..., gen_salt('bf'))).
 * Devuelve null si no existe, está inactivo o la contraseña no coincide.
 */
export async function validarFuncionario(email: string, contrasena: string): Promise<CuentaFuncionario | null | "sin-bd"> {
  const db = supabaseServidor();
  if (!db) return "sin-bd";

  const { data, error } = await db
    .from("funcionarios")
    .select("id, email, nombre, cargo, rol, clave_hash, activo")
    .eq("email", email)
    .maybeSingle();
  if (error) throw error;
  if (!data || !data.activo || !(await bcrypt.compare(contrasena, data.clave_hash))) return null;

  await db.from("funcionarios").update({ ultimo_acceso: new Date().toISOString() }).eq("id", data.id);
  return { id: data.id, email: data.email, nombre: data.nombre, cargo: data.cargo ?? "", rol: data.rol };
}
