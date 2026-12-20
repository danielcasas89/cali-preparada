// Tipos de dominio de CALI PREPARADA.
// Todos los datos de esta versión son ficticios (entorno de demostración).

export type ID = string;

export interface Entity {
  id: ID;
}

/* ---------- Catálogos ---------- */

export interface Comuna extends Entity {
  numero: number;
  nombre: string;
  activo: boolean;
  /** Centroide aproximado, solo para visualización demostrativa */
  lat: number;
  lng: number;
}

export interface Barrio extends Entity {
  comunaId: ID;
  nombre: string;
  activo: boolean;
}

export interface CatalogoItem extends Entity {
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export type CatalogoSimpleKey =
  | "tiposRiesgo"
  | "tiposVivienda"
  | "categoriasContenido"
  | "estadosReporte"
  | "tiposActividad";

/* ---------- Ciudadanía (datos del portal) ---------- */

export type TipoDocumento = "CC" | "TI" | "CE" | "PPT" | "PA";

export interface Ciudadano extends Entity {
  nombres: string;
  apellidos: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  telefono: string;
  email: string;
  comunaId: ID;
  barrioId: ID;
  direccion: string;
  autorizaDatos: boolean;
  aceptaTerminos: boolean;
  fechaRegistro: string;
  /** Número de 3 cifras para el sorteo (000–999) */
  numeroSorteo?: string;
}

export interface ContactoEmergencia {
  nombre: string;
  telefono: string;
  parentesco: string;
}

export interface PlanFamiliar {
  id: ID; // = ciudadanoId
  direccion: string;
  integrantes: number;
  apoyoEspecial: string;
  contactoPrincipal: ContactoEmergencia;
  contactoAlterno: ContactoEmergencia;
  puntoEncuentroBarrio: string;
  puntoEncuentroExterno: string;
  rutaEvacuacion: string;
  informacionAdicional: string;
  actualizado: string;
}

export interface KitChecklist {
  id: ID; // = ciudadanoId
  items: Record<string, boolean>;
  ultimaRevision: string | null;
}

/* ---------- Reportes ciudadanos ---------- */

export type EstadoReporte = "recibido" | "en_revision" | "validado" | "en_gestion" | "cerrado" | "descartado";

export interface ObservacionInterna {
  id: ID;
  autor: string;
  texto: string;
  fecha: string;
}

export interface CambioEstado {
  id: ID;
  fecha: string;
  autor: string;
  de: EstadoReporte | null;
  a: EstadoReporte;
  nota?: string;
}

export interface Reporte extends Entity {
  radicado: string;
  tipoRiesgoId: ID;
  descripcion: string;
  comunaId: ID;
  barrioId: ID;
  direccion: string;
  foto?: string;
  fecha: string;
  estado: EstadoReporte;
  ciudadanoId?: ID;
  /** Datos de contacto de quien reportó (solo en el panel) */
  reportante?: { nombre: string; telefono: string; email: string };
  responsable?: string;
  observaciones: ObservacionInterna[];
  historial: CambioEstado[];
  lat: number;
  lng: number;
  /** true si la ubicación viene del GPS del ciudadano; false si es el centro de la comuna */
  ubicacionPrecisa?: boolean;
}

/* ---------- Caracterización de hogares ---------- */

export type EstadoCaracterizacion = "borrador" | "completa" | "verificada";
export type NivelDano = "ninguno" | "leve" | "moderado" | "grave";
export type ResidenciaActual = "misma_vivienda" | "familiares" | "albergue" | "arriendo" | "otro";
export type InscripcionRegistro = "si" | "no" | "en_tramite" | "no_sabe";

export interface Hogar extends Entity {
  codigo: string;
  jefeHogar: string;
  documento: string;
  telefono: string;
  // A. Identificación y ubicación
  comunaId: ID;
  barrioId: ID;
  direccion: string;
  tipoViviendaId: ID;
  // B. Composición
  integrantes: number;
  ninos: number;
  mayores: number;
  discapacidad: number;
  gestantes: number;
  cuidadoPermanente: number;
  // C. Afectación
  danos: NivelDano;
  conceptoTecnico: boolean;
  evacuacion: boolean;
  residenciaActual: ResidenciaActual;
  inscripcionRegistro: InscripcionRegistro;
  // D. Preparación
  tienePlan: boolean;
  tienePuntoEncuentro: boolean;
  tieneMaleta: boolean;
  conoceRutas: boolean;
  conoceLineas: boolean;
  // E. Conocimientos y conductas
  conductaDurante: string;
  conductaFutura: string;
  // F. Información y comunicación
  mediosInformacion: string[];
  telefonoInteligente: boolean;
  accesoInternet: boolean;
  // G. Necesidades de apoyo
  apoyoPsicosocial: boolean;
  ayudasTecnicas: boolean;
  orientacionVivienda: boolean;
  // H. Autorización
  consentimiento: boolean;
  autorizaDatos: boolean;
  // Gestión
  estado: EstadoCaracterizacion;
  encuestador: string;
  fechaEncuesta: string;
  lat: number;
  lng: number;
  creado: string;
  actualizado: string;
}

/* ---------- Actividades ---------- */

export type TipoActividad = "taller" | "mio" | "bulevar" | "centro_comercial";
export type EstadoActividad = "programada" | "realizada" | "cancelada";

export interface Actividad extends Entity {
  tipoId: TipoActividad;
  nombre: string;
  fecha: string;
  comunaId: ID;
  ubicacion: string;
  responsable: string;
  /** Talleres: personas capacitadas. Jornadas: personas impactadas estimadas. */
  participantes: number;
  observaciones: string;
  evidencia?: string;
  estado: EstadoActividad;
}

/* ---------- Kits físicos ---------- */

export type EstadoKit = "disponible" | "asignado" | "entregado";

export interface Kit extends Entity {
  codigo: string;
  estado: EstadoKit;
  hogarId?: ID;
  beneficiario?: string;
  fechaEntrega?: string;
  responsable?: string;
  actaNumero?: string;
  observaciones?: string;
}

/* ---------- Contenidos y comunicaciones ---------- */

export interface Contenido extends Entity {
  titulo: string;
  descripcion: string;
  cuerpo: string;
  categoriaId: ID;
  imagen?: string;
  enlace?: string;
  descargable: boolean;
  publicado: boolean;
  fecha: string;
}

export type CategoriaComunicado = "prevencion" | "institucional" | "campana" | "comuna";

export interface Comunicado extends Entity {
  titulo: string;
  mensaje: string;
  categoria: CategoriaComunicado;
  fechaPublicacion: string;
  /** "todos" o el id de una comuna */
  audiencia: string;
  estado: "borrador" | "publicado";
}

/* ---------- Sistema ---------- */

export type ModuloKey =
  | "dashboard"
  | "hogares"
  | "mapa"
  | "reportes"
  | "actividades"
  | "kits"
  | "contenidos"
  | "comunicaciones"
  | "informes"
  | "usuarios"
  | "roles"
  | "catalogos"
  | "auditoria"
  | "configuracion";

export type NivelPermiso = "total" | "lectura" | "ninguno";

export interface Rol extends Entity {
  nombre: string;
  descripcion: string;
  permisos: Record<ModuloKey, NivelPermiso>;
  bloqueado?: boolean;
}

export interface Usuario extends Entity {
  nombre: string;
  email: string;
  cargo: string;
  rolId: ID;
  activo: boolean;
  ultimoAcceso: string | null;
}

export interface EventoAuditoria extends Entity {
  usuario: string;
  accion: string;
  modulo: string;
  fecha: string;
  descripcion: string;
}

export interface ConfiguracionGeneral {
  nombrePlataforma: string;
  entidadResponsable: string;
  correoContacto: string;
  telefonoContacto: string;
  textoBienvenida: string;
  colorInstitucional: string;
  estadoEntorno: "demostracion" | "pruebas" | "mantenimiento";
}

/** Sesión simulada: perfil ciudadano o un usuario institucional */
export interface Sesion {
  tipo: "ciudadano" | "usuario";
  ciudadanoId: ID;
  usuarioId: ID | null;
}
