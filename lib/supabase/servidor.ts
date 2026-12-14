// Solo para el servidor (rutas de la API): usa la clave secreta de Supabase
import { createClient } from "@supabase/supabase-js";

/** Cliente con la clave secreta. Devuelve null si la base de datos no está configurada. */
export function supabaseServidor() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) return null;
  return createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
}
