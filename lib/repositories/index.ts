import type {
  Actividad,
  Barrio,
  CatalogoItem,
  Ciudadano,
  Comuna,
  Comunicado,
  ConfiguracionGeneral,
  Contenido,
  EventoAuditoria,
  Hogar,
  Kit,
  KitChecklist,
  PlanFamiliar,
  Reporte,
  Rol,
  Sesion,
  Usuario,
} from "@/types";
import { createDocument, createRepository } from "./repository";

export const repos = {
  // Datos ciudadanos
  ciudadanos: createRepository<Ciudadano>("ciudadanos"),
  planes: createRepository<PlanFamiliar>("planes"),
  checklists: createRepository<KitChecklist>("checklists"),
  // Gestión institucional
  reportes: createRepository<Reporte>("reportes"),
  hogares: createRepository<Hogar>("hogares"),
  actividades: createRepository<Actividad>("actividades"),
  kits: createRepository<Kit>("kits"),
  contenidos: createRepository<Contenido>("contenidos"),
  comunicados: createRepository<Comunicado>("comunicados"),
  // Sistema
  usuarios: createRepository<Usuario>("usuarios"),
  roles: createRepository<Rol>("roles"),
  auditoria: createRepository<EventoAuditoria>("auditoria"),
  comunas: createRepository<Comuna>("comunas"),
  barrios: createRepository<Barrio>("barrios"),
  tiposRiesgo: createRepository<CatalogoItem>("tiposRiesgo"),
  tiposVivienda: createRepository<CatalogoItem>("tiposVivienda"),
  categoriasContenido: createRepository<CatalogoItem>("categoriasContenido"),
  estadosReporte: createRepository<CatalogoItem>("estadosReporte"),
  tiposActividad: createRepository<CatalogoItem>("tiposActividad"),
};

export const docs = {
  configuracion: createDocument<ConfiguracionGeneral>("configuracion"),
  sesion: createDocument<Sesion>("sesion"),
};

export type Repos = typeof repos;
export type RepoKey = keyof Repos;
export type RepoEntity<K extends RepoKey> = Repos[K] extends { list(): Promise<(infer T)[]> } ? T : never;

export { subscribe, notify, notifyAll } from "./repository";
export * from "./keys";
