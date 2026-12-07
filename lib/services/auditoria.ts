import { docs, repos } from "@/lib/repositories";
import { uid } from "@/lib/utils";

/** Nombre de quien realiza la acción según el perfil de demostración activo */
export async function actorActual() {
  const sesion = await docs.sesion.get();
  if (!sesion) return "Sistema";
  if (sesion.tipo === "ciudadano") {
    const c = await repos.ciudadanos.getById(sesion.ciudadanoId);
    return c ? `${c.nombres} ${c.apellidos} (ciudadano)` : "Ciudadano";
  }
  const u = sesion.usuarioId ? await repos.usuarios.getById(sesion.usuarioId) : undefined;
  return u?.nombre ?? "Usuario institucional";
}

export async function registrarEvento(accion: string, modulo: string, descripcion: string) {
  await repos.auditoria.create({
    id: uid("ev"),
    usuario: await actorActual(),
    accion,
    modulo,
    fecha: new Date().toISOString(),
    descripcion,
  });
}
