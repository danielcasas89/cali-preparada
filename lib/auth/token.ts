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
  return firmarToken(datos, secreto, DURACION_SESION_S);
}

export async function verificarSesion(token: string | undefined, secreto: string | null) {
  return verificarToken<SesionFuncionario>(token, secreto);
}

/* ---------- Sesión de ciudadanos ---------- */

export const COOKIE_CIUDADANO = "cp_ciudadano";
export const DURACION_SESION_CIUDADANO_S = 30 * 24 * 60 * 60; // 30 días

export interface SesionCiudadano {
  id: string;
  exp: number;
}

export const firmarSesionCiudadano = (id: string, secreto: string) => firmarToken({ id }, secreto, DURACION_SESION_CIUDADANO_S);
export const verificarSesionCiudadano = (token: string | undefined, secreto: string | null) => verificarToken<SesionCiudadano>(token, secreto);

/** Opciones de la cookie de sesión del ciudadano */
export const cookieCiudadano = (token: string) => ({
  name: COOKIE_CIUDADANO,
  value: token,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: DURACION_SESION_CIUDADANO_S,
});

/* ---------- Token firmado (genérico) ---------- */

async function firmarToken<T extends object>(datos: T, secreto: string, duracionS: number) {
  const payload = { ...datos, exp: Math.floor(Date.now() / 1000) + duracionS };
  const cuerpo = b64url(enc.encode(JSON.stringify(payload)));
  const firma = new Uint8Array(await crypto.subtle.sign("HMAC", await llave(secreto), enc.encode(cuerpo)));
  return `${cuerpo}.${b64url(firma)}`;
}

async function verificarToken<T extends { exp: number }>(token: string | undefined, secreto: string | null): Promise<T | null> {
  if (!token || !secreto) return null;
  const [cuerpo, firma] = token.split(".");
  if (!cuerpo || !firma) return null;
  try {
    const valida = await crypto.subtle.verify("HMAC", await llave(secreto), desdeB64url(firma), enc.encode(cuerpo));
    if (!valida) return null;
    const datos = JSON.parse(new TextDecoder().decode(desdeB64url(cuerpo))) as T;
    return datos.exp > Date.now() / 1000 ? datos : null;
  } catch {
    return null;
  }
}
