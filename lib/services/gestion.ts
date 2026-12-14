/** Servicios del panel administrativo */
import { repos } from "@/lib/repositories";
import { ESTADOS_REPORTE, TRANSICIONES_REPORTE } from "@/lib/data/constants";
import { todayISO, uid } from "@/lib/utils";
import type { ActividadInput, ComunicadoInput, ContenidoInput, EntregaKitInput, HogarInput } from "@/lib/validations";
import type { Actividad, Comunicado, Contenido, EstadoReporte, Hogar, Reporte } from "@/types";
import { actorActual, registrarEvento } from "./auditoria";
import { coordenadasDemo } from "./geo";

const nombreEstado = (e: EstadoReporte) => ESTADOS_REPORTE.find((x) => x.id === e)?.nombre ?? e;

/* ---------- Hogares ---------- */

export async function crearHogar(input: HogarInput) {
  const hogares = await repos.hogares.list();
  const n = hogares.reduce((max, h) => Math.max(max, Number(h.codigo.replace("HG-", "")) || 0), 0) + 1;
  const ahora = new Date().toISOString();
  const hogar: Hogar = {
    id: uid("h"),
    codigo: `HG-${String(n).padStart(4, "0")}`,
    ...input,
    ...(await coordenadasDemo(input.comunaId)),
    creado: ahora,
    actualizado: ahora,
  };
  await repos.hogares.create(hogar);
  await registrarEvento("Creación", "Caracterización", `Registró el hogar ${hogar.codigo}`);
  return hogar;
}

export async function actualizarHogar(id: string, input: HogarInput) {
  const previo = await repos.hogares.getById(id);
  if (!previo) throw new Error("El hogar no existe.");
  const coords = previo.comunaId === input.comunaId ? {} : await coordenadasDemo(input.comunaId);
  const hogar = await repos.hogares.update(id, { ...input, ...coords, actualizado: new Date().toISOString() });
  await registrarEvento("Edición", "Caracterización", `Actualizó la encuesta del hogar ${hogar.codigo}`);
  return hogar;
}

export async function eliminarHogar(id: string) {
  const hogar = await repos.hogares.getById(id);
  const kits = await repos.kits.list();
  if (kits.some((k) => k.hogarId === id && k.estado !== "disponible")) {
    throw new Error("No se puede eliminar: el hogar tiene un kit asignado o entregado.");
  }
  await repos.hogares.remove(id);
  await registrarEvento("Eliminación", "Caracterización", `Eliminó el hogar ${hogar?.codigo ?? id}`);
}

/* ---------- Reportes ---------- */

/** Trae del servidor todos los reportes reales y reemplaza los de demostración del navegador */
export async function sincronizarReportesPanel() {
  const r = await fetch("/api/funcionarios/reportes", { cache: "no-store" }).catch(() => null);
  if (r?.status === 403) return repos.reportes.replaceAll([]); // su rol no ve reportes: nada de demostración
  if (!r?.ok) return;
  const { reportes } = (await r.json()) as { reportes: Reporte[] };
  await repos.reportes.replaceAll(reportes);
}

/** Envía la acción al servidor. Devuelve null si no hay base de datos (demo local). */
async function accionReporte(id: string, body: Record<string, unknown>): Promise<Reporte | null> {
  const r = await fetch(`/api/funcionarios/reportes/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (r.status === 503) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "No pudimos guardar el cambio.");
  await repos.reportes.upsert(d.reporte);
  return d.reporte as Reporte;
}

export async function cambiarEstadoReporte(id: string, a: EstadoReporte, nota?: string) {
  const reporte = await repos.reportes.getById(id);
  if (!reporte) throw new Error("El reporte no existe.");
  if (!TRANSICIONES_REPORTE[reporte.estado].includes(a)) {
    throw new Error(`No es posible pasar de ${nombreEstado(reporte.estado)} a ${nombreEstado(a)}.`);
  }
  const autor = await actorActual();
  const actualizado =
    (await accionReporte(id, { accion: "estado", a, nota: nota || undefined })) ??
    (await repos.reportes.update(id, {
      estado: a,
      responsable: reporte.responsable ?? autor,
      historial: [...reporte.historial, { id: uid("hx"), fecha: new Date().toISOString(), autor, de: reporte.estado, a, nota: nota || undefined }],
    }));
  await registrarEvento("Cambio de estado", "Reportes ciudadanos", `Reporte ${reporte.radicado}: ${nombreEstado(reporte.estado)} → ${nombreEstado(a)}`);
  return actualizado;
}

export async function agregarObservacion(id: string, texto: string) {
  const reporte = await repos.reportes.getById(id);
  if (!reporte) throw new Error("El reporte no existe.");
  const autor = await actorActual();
  if (!(await accionReporte(id, { accion: "observacion", texto }))) {
    await repos.reportes.update(id, {
      observaciones: [...reporte.observaciones, { id: uid("ob"), autor, texto, fecha: new Date().toISOString() }],
    });
  }
  await registrarEvento("Observación", "Reportes ciudadanos", `Agregó una observación interna al reporte ${reporte.radicado}`);
}

export async function asignarResponsable(id: string, responsable: string) {
  const reporte = (await accionReporte(id, { accion: "responsable", responsable })) ?? (await repos.reportes.update(id, { responsable }));
  await registrarEvento("Asignación", "Reportes ciudadanos", `Asignó a ${responsable} la revisión del reporte ${reporte.radicado}`);
}

/* ---------- Actividades ---------- */

export async function guardarActividad(input: ActividadInput, id?: string) {
  if (id) {
    const a = await repos.actividades.update(id, input);
    await registrarEvento("Edición", "Actividades", `Actualizó la actividad «${a.nombre}» (${a.fecha})`);
    return a;
  }
  const actividad: Actividad = { id: uid("a"), ...input };
  await repos.actividades.create(actividad);
  await registrarEvento("Creación", "Actividades", `Registró la actividad «${actividad.nombre}» (${actividad.fecha})`);
  return actividad;
}

export async function eliminarActividad(id: string) {
  const a = await repos.actividades.getById(id);
  await repos.actividades.remove(id);
  await registrarEvento("Eliminación", "Actividades", `Eliminó la actividad «${a?.nombre ?? id}»`);
}

/* ---------- Kits ---------- */

export async function actualizarKit(id: string, input: EntregaKitInput) {
  const kit = await repos.kits.getById(id);
  if (!kit) throw new Error("El kit no existe.");
  if (input.estado === "disponible") {
    await repos.kits.update(id, {
      estado: "disponible",
      hogarId: undefined,
      beneficiario: undefined,
      fechaEntrega: undefined,
      responsable: undefined,
      actaNumero: undefined,
      observaciones: input.observaciones,
    });
    await registrarEvento("Liberación", "Kits", `Liberó el kit ${kit.codigo}`);
    return;
  }
  const kits = await repos.kits.list();
  const otro = kits.find((k) => k.id !== id && k.hogarId === input.hogarId && k.estado !== "disponible");
  if (otro) throw new Error(`Ese hogar ya tiene el kit ${otro.codigo} ${otro.estado === "entregado" ? "entregado" : "asignado"}.`);
  const hogar = await repos.hogares.getById(input.hogarId);
  await repos.kits.update(id, {
    estado: input.estado,
    hogarId: input.hogarId,
    beneficiario: hogar?.jefeHogar,
    responsable: input.responsable,
    fechaEntrega: input.estado === "entregado" ? input.fechaEntrega : undefined,
    actaNumero: input.estado === "entregado" ? kit.actaNumero ?? `ACTA-${kit.codigo.replace("KIT-", "").padStart(4, "0")}` : undefined,
    observaciones: input.observaciones,
  });
  await registrarEvento(
    input.estado === "entregado" ? "Entrega" : "Asignación",
    "Kits",
    `${input.estado === "entregado" ? "Registró la entrega" : "Asignó"} del kit ${kit.codigo} al hogar ${hogar?.codigo ?? ""}`,
  );
}

/* ---------- Contenidos y comunicados (Supabase; sin base de datos, en el navegador) ---------- */

/** Llama a la API del panel. Devuelve null si no hay base de datos (demo local). */
async function apiPanel<T>(metodo: string, url: string, body?: unknown): Promise<T | null> {
  const r = await fetch(url, { method: metodo, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 503) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "No pudimos guardar el cambio.");
  return d as T;
}

/** Trae del servidor las guías y comunicados (también borradores) para el panel */
export async function sincronizarPublicacionesPanel() {
  const [ct, cm] = await Promise.all([
    fetch("/api/funcionarios/contenidos", { cache: "no-store" }).catch(() => null),
    fetch("/api/funcionarios/comunicados", { cache: "no-store" }).catch(() => null),
  ]);
  if (ct?.ok) await repos.contenidos.replaceAll(((await ct.json()) as { contenidos: Contenido[] }).contenidos);
  if (cm?.ok) await repos.comunicados.replaceAll(((await cm.json()) as { comunicados: Comunicado[] }).comunicados);
}

export async function guardarContenido(input: ContenidoInput, id?: string) {
  const data = { ...input, enlace: input.enlace || undefined };
  const r = await apiPanel<{ contenido: Contenido }>(id ? "PATCH" : "POST", id ? `/api/funcionarios/contenidos/${id}` : "/api/funcionarios/contenidos", input);
  let c: Contenido;
  if (r) {
    c = r.contenido;
    await repos.contenidos.upsert(c);
  } else if (id) {
    c = await repos.contenidos.update(id, data);
  } else {
    c = { id: uid("ct"), ...data, fecha: todayISO() };
    await repos.contenidos.create(c);
  }
  await registrarEvento(id ? "Edición" : c.publicado ? "Publicación" : "Creación", "Contenidos", `${id ? "Actualizó" : c.publicado ? "Publicó" : "Creó como borrador"} el contenido «${c.titulo}»`);
  return c;
}

export async function alternarPublicacionContenido(id: string) {
  const c = await repos.contenidos.getById(id);
  if (!c) return;
  const r = await apiPanel<{ contenido: Contenido }>("PATCH", `/api/funcionarios/contenidos/${id}`, { publicado: !c.publicado });
  if (r) await repos.contenidos.upsert(r.contenido);
  else await repos.contenidos.update(id, { publicado: !c.publicado });
  await registrarEvento(c.publicado ? "Despublicación" : "Publicación", "Contenidos", `${c.publicado ? "Despublicó" : "Publicó"} el contenido «${c.titulo}»`);
}

export async function eliminarContenido(id: string) {
  const c = await repos.contenidos.getById(id);
  await apiPanel("DELETE", `/api/funcionarios/contenidos/${id}`);
  await repos.contenidos.remove(id);
  await registrarEvento("Eliminación", "Contenidos", `Eliminó el contenido «${c?.titulo ?? id}»`);
}

export async function guardarComunicado(input: ComunicadoInput, id?: string) {
  const previo = id ? await repos.comunicados.getById(id) : undefined;
  const r = await apiPanel<{ comunicado: Comunicado }>(id ? "PATCH" : "POST", id ? `/api/funcionarios/comunicados/${id}` : "/api/funcionarios/comunicados", input);
  let c: Comunicado;
  if (r) {
    c = r.comunicado;
    await repos.comunicados.upsert(c);
  } else {
    c = id ? await repos.comunicados.update(id, input) : await repos.comunicados.create({ id: uid("cm"), ...input });
  }
  const publicado = c.estado === "publicado" && previo?.estado !== "publicado";
  await registrarEvento(publicado ? "Publicación" : id ? "Edición" : "Creación", "Comunicaciones", `${publicado ? "Publicó" : id ? "Actualizó" : "Creó"} el comunicado «${c.titulo}»`);
  return c;
}

export async function eliminarComunicado(id: string) {
  const c = await repos.comunicados.getById(id);
  await apiPanel("DELETE", `/api/funcionarios/comunicados/${id}`);
  await repos.comunicados.remove(id);
  await registrarEvento("Eliminación", "Comunicaciones", `Eliminó el comunicado «${c?.titulo ?? id}»`);
}

export async function registrarExportacion(nombre: string) {
  await registrarEvento("Exportación", "Informes", `Exportó ${nombre} (CSV)`);
}
