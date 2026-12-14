/**
 * Sesión de funcionarios: token firmado con HMAC-SHA256 en una cookie httpOnly.
 * Usa Web Crypto, así que funciona igual en el middleware y en las rutas de la API.
 */
export const COOKIE_FUNCIONARIO = "cp_funcionario";
export const DURACION_SESION_S = 8 * 60 * 60; // 8 horas

export interface SesionFuncionario {
  email: string;
  nombre: string;
  cargo: string;
  rol: string;
  exp: number; // segundos desde epoch
}

const enc = new TextEncoder();

function b64url(bytes: Uint8Array) {
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function desdeB64url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function llave(secreto: string) {
  return crypto.subtle.importKey("raw", enc.encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

/** Firma con AUTH_SECRET si existe; si no, con la clave secreta de Supabase (nunca sale del servidor) */
export function secretoSesion() {
  const s = process.env.AUTH_SECRET || process.env.SUPABASE_SECRET_KEY;
  return s && s.length >= 32 ? `cp-sesion:${s}` : null;
}

export async function firmarSesion(datos: Omit<SesionFuncionario, "exp">, secreto: string) {
  const payload: SesionFuncionario = { ...datos, exp: Math.floor(Date.now() / 1000) + DURACION_SESION_S };
  const cuerpo = b64url(enc.encode(JSON.stringify(payload)));
  const firma = new Uint8Array(await crypto.subtle.sign("HMAC", await llave(secreto), enc.encode(cuerpo)));
  return `${cuerpo}.${b64url(firma)}`;
}

export async function verificarSesion(token: string | undefined, secreto: string | null): Promise<SesionFuncionario | null> {
  if (!token || !secreto) return null;
  const [cuerpo, firma] = token.split(".");
  if (!cuerpo || !firma) return null;
  try {
    const valida = await crypto.subtle.verify("HMAC", await llave(secreto), desdeB64url(firma), enc.encode(cuerpo));
    if (!valida) return null;
    const datos = JSON.parse(new TextDecoder().decode(desdeB64url(cuerpo))) as SesionFuncionario;
    return datos.exp > Date.now() / 1000 ? datos : null;
  } catch {
    return null;
  }
}
