/** Servicios de sesión simulada */
import { docs, repos } from "@/lib/repositories";
import type { Sesion } from "@/types";

export async function cambiarSesion(sesion: Sesion) {
  await docs.sesion.set(sesion);
  if (sesion.tipo === "usuario" && sesion.usuarioId) {
    await repos.usuarios.update(sesion.usuarioId, { ultimoAcceso: new Date().toISOString() });
  }
}

export interface FuncionarioActivo {
  email: string;
  nombre: string;
  cargo: string;
  rol: string;
}

/** Deja activa en la app la cuenta del funcionario que ingresó (validada por el servidor) */
export async function activarFuncionario(f: FuncionarioActivo) {
  const id = `f:${f.email}`;
  await repos.usuarios.upsert({ id, nombre: f.nombre, email: f.email, cargo: f.cargo, rolId: f.rol, activo: true, ultimoAcceso: new Date().toISOString() });
  const actual = await docs.sesion.get();
  if (actual?.tipo !== "usuario" || actual.usuarioId !== id) {
    await docs.sesion.set({ tipo: "usuario", ciudadanoId: actual?.ciudadanoId ?? "", usuarioId: id });
  }
}

export async function cerrarSesionFuncionario() {
  await fetch("/api/funcionarios/salir", { method: "POST" });
  const actual = await docs.sesion.get();
  await docs.sesion.set({ tipo: "ciudadano", ciudadanoId: actual?.ciudadanoId ?? "", usuarioId: null });
}
