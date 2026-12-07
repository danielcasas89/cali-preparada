/** Servicios de sesión simulada */
import { docs, repos } from "@/lib/repositories";
import type { Sesion } from "@/types";

export async function cambiarSesion(sesion: Sesion) {
  await docs.sesion.set(sesion);
  if (sesion.tipo === "usuario" && sesion.usuarioId) {
    await repos.usuarios.update(sesion.usuarioId, { ultimoAcceso: new Date().toISOString() });
  }
}
