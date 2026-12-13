// Solo para el servidor (rutas de la API): usa node:crypto
import { scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Cuentas de funcionarios, definidas en la variable de entorno ADMIN_USERS (JSON):
 * [{ "email": "...", "nombre": "...", "cargo": "...", "rol": "admin_institucional", "hash": "scrypt:..." }]
 * El hash se genera con `npm run hash-password`. Las contraseñas nunca se guardan en texto plano.
 */
export const ROLES_FUNCIONARIO = ["admin_tecnico", "admin_institucional", "gestor_reportes", "gestor_caracterizacion", "gestor_contenidos", "consulta"] as const;

export interface CuentaFuncionario {
  email: string;
  nombre: string;
  cargo: string;
  rol: (typeof ROLES_FUNCIONARIO)[number];
  hash: string;
}

export function cuentasFuncionarios(): CuentaFuncionario[] {
  try {
    const lista = JSON.parse(process.env.ADMIN_USERS ?? "[]") as Partial<CuentaFuncionario>[];
    return lista
      .filter((c) => c.email && c.hash && c.rol && (ROLES_FUNCIONARIO as readonly string[]).includes(c.rol))
      .map((c) => ({ email: c.email!.trim().toLowerCase(), nombre: c.nombre ?? c.email!, cargo: c.cargo ?? "", rol: c.rol!, hash: c.hash! }));
  } catch {
    return [];
  }
}

/** Formato del hash: scrypt:<sal base64>:<clave derivada base64> (sin "$", que los archivos .env interpretan como variable) */
export function verificarContrasena(contrasena: string, hash: string) {
  const [alg, sal, clave] = hash.split(":");
  if (alg !== "scrypt" || !sal || !clave) return false;
  const esperado = Buffer.from(clave, "base64");
  const calculado = scryptSync(contrasena, Buffer.from(sal, "base64"), esperado.length);
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}
