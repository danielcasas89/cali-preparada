/**
 * Claves de almacenamiento, separadas por dominio:
 *  - ciudadano: datos que pertenecen a la ciudadanía (registro, plan, checklist)
 *  - gestion:   información operativa institucional
 *  - sistema:   usuarios, roles, catálogos, auditoría y configuración
 */
export const STORAGE_PREFIX = "cp:";

export const COLLECTIONS = {
  ciudadanos: "cp:ciudadano:ciudadanos",
  planes: "cp:ciudadano:planes",
  checklists: "cp:ciudadano:checklists",

  reportes: "cp:gestion:reportes",
  hogares: "cp:gestion:hogares",
  actividades: "cp:gestion:actividades",
  kits: "cp:gestion:kits",
  contenidos: "cp:gestion:contenidos",
  comunicados: "cp:gestion:comunicados",

  usuarios: "cp:sistema:usuarios",
  roles: "cp:sistema:roles",
  auditoria: "cp:sistema:auditoria",
  comunas: "cp:sistema:cat:comunas",
  barrios: "cp:sistema:cat:barrios",
  tiposRiesgo: "cp:sistema:cat:tipos-riesgo",
  tiposVivienda: "cp:sistema:cat:tipos-vivienda",
  categoriasContenido: "cp:sistema:cat:categorias-contenido",
  estadosReporte: "cp:sistema:cat:estados-reporte",
  tiposActividad: "cp:sistema:cat:tipos-actividad",
} as const;

export const DOCUMENTS = {
  configuracion: "cp:sistema:configuracion",
  sesion: "cp:sesion",
  version: "cp:meta:version",
} as const;

export type CollectionKey = keyof typeof COLLECTIONS;
export type DocumentKey = keyof typeof DOCUMENTS;

/** Se incrementa cuando cambia la forma de los datos semilla */
export const SEED_VERSION = "2026.12.3";
