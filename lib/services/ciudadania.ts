/** Servicios del portal ciudadano */
import { docs, repos } from "@/lib/repositories";
import { uid } from "@/lib/utils";
import type { IngresoInput, RegistroInput, PlanInput, ReporteInput } from "@/lib/validations";
import type { Ciudadano, Comunicado, Contenido, KitChecklist, PlanFamiliar, Reporte } from "@/types";
import { registrarEvento } from "./auditoria";
import { coordenadasDemo } from "./geo";

/** Guarda el registro en la base de datos (Supabase). Si no está configurada, devuelve null. */
async function guardarEnBaseDeDatos(input: RegistroInput): Promise<{ id: string; fechaRegistro: string; numeroSorteo: string | null } | null> {
  const r = await fetch("/api/ciudadanos/registro", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
  if (r.status === 503) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "No fue posible completar el registro.");
  return d;
}

/** Demo local sin base de datos: número libre al azar entre los ciudadanos del navegador */
function numeroLocal(ciudadanos: Ciudadano[]) {
  const usados = new Set(ciudadanos.map((c) => c.numeroSorteo));
  const libres = Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, "0")).filter((n) => !usados.has(n));
  return libres[Math.floor(Math.random() * libres.length)];
}

export async function registrarCiudadano(input: RegistroInput) {
  const ciudadanos = await repos.ciudadanos.list();
  if (ciudadanos.some((c) => c.numeroDocumento === input.numeroDocumento && c.tipoDocumento === input.tipoDocumento)) {
    throw new Error("Ya existe una cuenta con ese documento. Inicia sesión con tu correo.");
  }
  const guardado = await guardarEnBaseDeDatos(input);
  // La contraseña solo viaja al servidor; nunca se guarda en el navegador
  const { contrasena: _c, confirmarContrasena: _cc, ...datos } = input;
  const ciudadano: Ciudadano = {
    id: guardado?.id ?? uid("ci"),
    ...datos,
    fechaRegistro: guardado?.fechaRegistro ?? new Date().toISOString(),
    numeroSorteo: guardado ? guardado.numeroSorteo ?? undefined : numeroLocal(ciudadanos),
  };
  await repos.ciudadanos.create(ciudadano);
  // El nuevo registro pasa a ser el perfil ciudadano activo de la demostración
  await docs.sesion.set({ tipo: "ciudadano", ciudadanoId: ciudadano.id, usuarioId: (await docs.sesion.get())?.usuarioId ?? null });
  await registrarEvento("Registro", "Portal ciudadano", `Nuevo registro ciudadano: ${ciudadano.nombres} ${ciudadano.apellidos}`);
  return ciudadano;
}

/** Ingreso con correo y contraseña contra la base de datos. Sin base configurada (demo local), basta el correo. */
export async function ingresarCiudadano(input: IngresoInput) {
  const r = await fetch("/api/ciudadanos/ingreso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
  const d = await r.json().catch(() => ({}));
  let c: Ciudadano | undefined;
  if (r.status === 503) {
    const email = input.email.trim().toLowerCase();
    c = (await repos.ciudadanos.list()).find((x) => x.email.toLowerCase() === email);
    if (!c) throw new Error("No encontramos una cuenta con ese correo. Revisa los datos o regístrate.");
  } else if (!r.ok) {
    throw new Error(d.error ?? "No pudimos iniciar sesión. Intenta de nuevo.");
  } else {
    c = d.ciudadano as Ciudadano;
    // Deja una copia en este navegador para que el resto del portal la encuentre
    await repos.ciudadanos.upsert(c);
    await sincronizarPreparacion();
  }
  const actual = await docs.sesion.get();
  await docs.sesion.set({ tipo: "ciudadano", ciudadanoId: c.id, usuarioId: actual?.usuarioId ?? null });
  return c;
}

/**
 * Pone de acuerdo la sesión del navegador con la del servidor:
 * restaura la cuenta en un dispositivo nuevo y cierra las sesiones que el servidor ya no reconoce.
 * Sin base de datos (demo local) no cambia nada.
 */
export async function sincronizarSesionCiudadano() {
  const r = await fetch("/api/ciudadanos/sesion", { cache: "no-store" }).catch(() => null);
  if (!r || (r.status !== 200 && r.status !== 401)) return;
  const actual = await docs.sesion.get();
  if (r.status === 401) {
    if (actual?.ciudadanoId) await docs.sesion.set({ ...actual, ciudadanoId: "" });
    return;
  }
  const { ciudadano } = (await r.json()) as { ciudadano: Ciudadano };
  await repos.ciudadanos.upsert(ciudadano);
  sincronizarPreparacion();
  if (actual?.ciudadanoId !== ciudadano.id) {
    await docs.sesion.set({ tipo: "ciudadano", ciudadanoId: ciudadano.id, usuarioId: actual?.usuarioId ?? null });
  }
}

/** Trae las guías y comunicados publicados para el portal */
export async function sincronizarPublicacionesPortal() {
  const r = await fetch("/api/publico/publicaciones", { cache: "no-store" }).catch(() => null);
  if (!r?.ok) return;
  const d = (await r.json()) as { contenidos: Contenido[]; comunicados: Comunicado[] };
  await Promise.all([repos.contenidos.replaceAll(d.contenidos), repos.comunicados.replaceAll(d.comunicados)]);
}

export async function cerrarSesionCiudadano() {
  await fetch("/api/ciudadanos/salir", { method: "POST" }).catch(() => null);
  const actual = await docs.sesion.get();
  await docs.sesion.set({ tipo: "ciudadano", ciudadanoId: "", usuarioId: actual?.usuarioId ?? null });
}

/** PUT a la API de preparación. null si no hay base de datos (demo local). */
async function guardarPreparacion<T>(body: unknown): Promise<T | null> {
  const r = await fetch("/api/ciudadanos/preparacion", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (r.status === 503) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "No pudimos guardar. Intenta de nuevo.");
  return d as T;
}

/** Trae del servidor el plan familiar y el kit del ciudadano de la sesión */
export async function sincronizarPreparacion() {
  const r = await fetch("/api/ciudadanos/preparacion", { cache: "no-store" }).catch(() => null);
  if (!r?.ok) return;
  const { plan, kit } = (await r.json()) as { plan: PlanFamiliar | null; kit: KitChecklist | null };
  if (plan) await repos.planes.upsert(plan);
  if (kit) await repos.checklists.upsert(kit);
}

export async function guardarPlan(ciudadanoId: string, input: PlanInput) {
  const r = await guardarPreparacion<{ plan: PlanFamiliar }>({ plan: input });
  const plan: PlanFamiliar = r?.plan ?? { id: ciudadanoId, ...input, actualizado: new Date().toISOString() };
  await repos.planes.upsert(plan);
  return plan;
}

const CAMPOS_PLAN: ((p: PlanFamiliar) => boolean)[] = [
  (p) => !!p.direccion,
  (p) => p.integrantes > 0,
  (p) => !!p.apoyoEspecial,
  (p) => !!p.contactoPrincipal.nombre && !!p.contactoPrincipal.telefono,
  (p) => !!p.contactoAlterno.nombre && !!p.contactoAlterno.telefono,
  (p) => !!p.puntoEncuentroBarrio,
  (p) => !!p.puntoEncuentroExterno,
  (p) => !!p.rutaEvacuacion,
];

export function avancePlan(plan?: PlanFamiliar | null) {
  if (!plan) return 0;
  return Math.round((CAMPOS_PLAN.filter((f) => f(plan)).length / CAMPOS_PLAN.length) * 100);
}

export async function actualizarChecklist(ciudadanoId: string, items: Record<string, boolean>, revisado = false) {
  const actual = await repos.checklists.getById(ciudadanoId);
  const local: KitChecklist = {
    id: ciudadanoId,
    items,
    ultimaRevision: revisado ? new Date().toISOString() : actual?.ultimaRevision ?? null,
  };
  // Se marca de una vez en pantalla; luego se confirma con el servidor
  await repos.checklists.upsert(local);
  try {
    const r = await guardarPreparacion<{ kit: KitChecklist }>({ kit: { items, revisado } });
    if (r) await repos.checklists.upsert(r.kit);
    return r?.kit ?? local;
  } catch (e) {
    if (actual) await repos.checklists.upsert(actual);
    else await repos.checklists.remove(ciudadanoId);
    throw e;
  }
}

/** Envía el reporte al servidor. Sin base de datos (demo local) se guarda en el navegador. */
export async function crearReporte(input: ReporteInput, ciudadanoId?: string) {
  let r: Response;
  try {
    r = await fetch("/api/ciudadanos/reportes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("La conexión está tardando mucho. Revisa «Mis reportes» antes de enviarlo de nuevo.");
  }
  if (r.status !== 503) {
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error ?? "No pudimos enviar el reporte. Intenta de nuevo.");
    // La foto ya está en el servidor; aquí se conserva la vista previa para mostrarla sin otra descarga
    const reporte = { ...(d.reporte as Reporte), foto: input.foto };
    repos.reportes.upsert(reporte).catch(() => null);
    return reporte;
  }
  return crearReporteLocal(input, ciudadanoId);
}

/** Trae del servidor los reportes del ciudadano y los deja en el navegador para mostrarlos */
export async function sincronizarMisReportes() {
  const r = await fetch("/api/ciudadanos/reportes", { cache: "no-store" }).catch(() => null);
  if (!r?.ok) return;
  const { reportes } = (await r.json()) as { reportes: Reporte[] };
  await Promise.all(reportes.map((x) => repos.reportes.upsert(x)));
}

async function crearReporteLocal(input: ReporteInput, ciudadanoId?: string) {
  const reportes = await repos.reportes.list();
  const consecutivo = reportes.reduce((max, r) => Math.max(max, Number(r.radicado.split("-").pop()) || 0), 0) + 1;
  const ahora = new Date().toISOString();
  const coords = input.lat !== undefined && input.lng !== undefined ? { lat: input.lat, lng: input.lng, ubicacionPrecisa: true } : await coordenadasDemo(input.comunaId);
  const reporte: Reporte = {
    id: uid("r"),
    radicado: `CP-${new Date().getFullYear()}-${String(consecutivo).padStart(6, "0")}`,
    ...input,
    fecha: input.fecha.length === 10 ? `${input.fecha}T${ahora.slice(11)}` : input.fecha,
    estado: "recibido",
    ciudadanoId,
    observaciones: [],
    historial: [{ id: uid("hx"), fecha: ahora, autor: "Portal ciudadano", de: null, a: "recibido" }],
    ...coords,
  };
  await repos.reportes.create(reporte);
  await registrarEvento("Creación", "Reportes ciudadanos", `Se recibió el reporte ${reporte.radicado}`);
  return reporte;
}
