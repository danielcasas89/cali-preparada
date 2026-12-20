import type {
  CategoriaComunicado,
  EstadoActividad,
  EstadoCaracterizacion,
  EstadoKit,
  EstadoReporte,
  InscripcionRegistro,
  ModuloKey,
  NivelDano,
  ResidenciaActual,
  TipoActividad,
  TipoDocumento,
} from "@/types";

export const METAS = {
  hogares: 3000,
  capacitados: 900,
  kits: 125,
  jornadasMio: 240,
  jornadasBulevares: 75,
  alcance: 222750,
} as const;

export const ESTADOS_REPORTE: { id: EstadoReporte; nombre: string; tono: Tono }[] = [
  { id: "recibido", nombre: "Recibido", tono: "info" },
  { id: "en_revision", nombre: "En revisión", tono: "alerta" },
  { id: "validado", nombre: "Validado", tono: "brand" },
  { id: "en_gestion", nombre: "En gestión", tono: "violeta" },
  { id: "cerrado", nombre: "Cerrado", tono: "exito" },
  { id: "descartado", nombre: "Descartado", tono: "neutro" },
];

/** Transiciones permitidas en el flujo de revisión institucional */
export const TRANSICIONES_REPORTE: Record<EstadoReporte, EstadoReporte[]> = {
  recibido: ["en_revision", "validado", "descartado"],
  en_revision: ["validado", "descartado"],
  validado: ["en_gestion", "en_revision"],
  en_gestion: ["cerrado"],
  cerrado: [],
  descartado: ["en_revision"],
};

export type Tono = "info" | "alerta" | "brand" | "violeta" | "exito" | "neutro" | "peligro";

export const ESTADOS_CARACTERIZACION: { id: EstadoCaracterizacion; nombre: string; tono: Tono }[] = [
  { id: "borrador", nombre: "Borrador", tono: "neutro" },
  { id: "completa", nombre: "Completa", tono: "info" },
  { id: "verificada", nombre: "Verificada", tono: "exito" },
];

export const ESTADOS_KIT: { id: EstadoKit; nombre: string; tono: Tono }[] = [
  { id: "disponible", nombre: "Disponible", tono: "neutro" },
  { id: "asignado", nombre: "Asignado", tono: "alerta" },
  { id: "entregado", nombre: "Entregado", tono: "exito" },
];

export const ESTADOS_ACTIVIDAD: { id: EstadoActividad; nombre: string; tono: Tono }[] = [
  { id: "programada", nombre: "Programada", tono: "info" },
  { id: "realizada", nombre: "Realizada", tono: "exito" },
  { id: "cancelada", nombre: "Cancelada", tono: "neutro" },
];

export const TIPOS_ACTIVIDAD: { id: TipoActividad; nombre: string; metrica: string }[] = [
  { id: "taller", nombre: "Taller comunitario", metrica: "Personas capacitadas" },
  { id: "mio", nombre: "Intervención en estación o terminal del MIO", metrica: "Personas impactadas (estimado)" },
  { id: "bulevar", nombre: "Campaña en bulevar", metrica: "Personas impactadas (estimado)" },
  { id: "centro_comercial", nombre: "Campaña en centro comercial", metrica: "Personas impactadas (estimado)" },
];

export const NIVELES_DANO: { id: NivelDano; nombre: string }[] = [
  { id: "ninguno", nombre: "Sin daños" },
  { id: "leve", nombre: "Leves" },
  { id: "moderado", nombre: "Moderados" },
  { id: "grave", nombre: "Graves" },
];

export const RESIDENCIA: { id: ResidenciaActual; nombre: string }[] = [
  { id: "misma_vivienda", nombre: "En la misma vivienda" },
  { id: "familiares", nombre: "Con familiares o amigos" },
  { id: "albergue", nombre: "Albergue temporal" },
  { id: "arriendo", nombre: "Arriendo temporal" },
  { id: "otro", nombre: "Otro lugar" },
];

export const INSCRIPCION: { id: InscripcionRegistro; nombre: string }[] = [
  { id: "si", nombre: "Sí" },
  { id: "no", nombre: "No" },
  { id: "en_tramite", nombre: "En trámite" },
  { id: "no_sabe", nombre: "No sabe" },
];

export const MEDIOS_INFORMACION = ["Radio", "Televisión", "Redes sociales", "WhatsApp", "Líderes comunitarios", "Prensa", "Perifoneo"];

export const TIPOS_DOCUMENTO: { id: TipoDocumento; nombre: string }[] = [
  { id: "CC", nombre: "Cédula de ciudadanía" },
  { id: "TI", nombre: "Tarjeta de identidad" },
  { id: "CE", nombre: "Cédula de extranjería" },
  { id: "PPT", nombre: "Permiso por protección temporal" },
  { id: "PA", nombre: "Pasaporte" },
];

export const CATEGORIAS_COMUNICADO: { id: CategoriaComunicado; nombre: string }[] = [
  { id: "prevencion", nombre: "Recomendación de prevención" },
  { id: "institucional", nombre: "Información institucional" },
  { id: "campana", nombre: "Campaña educativa" },
  { id: "comuna", nombre: "Mensaje por comuna" },
];

export const KIT_ITEMS: { id: string; nombre: string; detalle: string }[] = [
  { id: "morral", nombre: "Morral", detalle: "Resistente, fácil de cargar y ubicado cerca de la salida." },
  { id: "linterna", nombre: "Linterna recargable con radio", detalle: "Revisa la carga cada mes." },
  { id: "pito", nombre: "Pito de emergencia", detalle: "Sirve para pedir ayuda sin gastar energía." },
  { id: "botiquin", nombre: "Botiquín básico", detalle: "Gasas, vendas, curitas, guantes y antiséptico." },
  { id: "manta", nombre: "Manta térmica", detalle: "Ayuda a conservar el calor corporal." },
  { id: "poncho", nombre: "Poncho", detalle: "Protección contra la lluvia." },
  { id: "bolsa", nombre: "Bolsa hermética para documentos", detalle: "Mantiene secos los papeles importantes." },
  { id: "tapabocas", nombre: "Tapabocas", detalle: "Protege del polvo y escombros." },
  { id: "gel", nombre: "Gel antibacterial", detalle: "Para higiene de manos cuando no hay agua." },
  { id: "agua", nombre: "Agua", detalle: "Botellas selladas; renuévalas según la fecha de vencimiento." },
  { id: "alimentos", nombre: "Alimentos no perecederos", detalle: "Enlatados o empacados que no requieran cocción." },
  { id: "medicamentos", nombre: "Medicamentos personales", detalle: "Con copia de la fórmula médica." },
  { id: "documentos", nombre: "Copias de documentos importantes", detalle: "Identidad, escrituras o contrato, seguros." },
];

export const MODULOS: { id: ModuloKey; nombre: string; area: "admin" | "tecnico" }[] = [
  { id: "dashboard", nombre: "Dashboard", area: "admin" },
  { id: "hogares", nombre: "Caracterización de hogares", area: "admin" },
  { id: "mapa", nombre: "Visor geográfico", area: "admin" },
  { id: "reportes", nombre: "Reportes ciudadanos", area: "admin" },
  { id: "actividades", nombre: "Capacitaciones y actividades", area: "admin" },
  { id: "kits", nombre: "Kits de emergencia", area: "admin" },
  { id: "contenidos", nombre: "Contenidos", area: "admin" },
  { id: "comunicaciones", nombre: "Comunicaciones", area: "admin" },
  { id: "informes", nombre: "Reportes e informes", area: "admin" },
  { id: "usuarios", nombre: "Usuarios", area: "tecnico" },
  { id: "roles", nombre: "Roles y permisos", area: "tecnico" },
  { id: "catalogos", nombre: "Catálogos", area: "tecnico" },
  { id: "auditoria", nombre: "Auditoría", area: "tecnico" },
  { id: "configuracion", nombre: "Configuración", area: "tecnico" },
];

export const AVISO_RUFE =
  "El registro en esta plataforma no reemplaza la inscripción en el RUFE o RUD ni representa una solicitud o aprobación de ayudas. La caracterización oficial corresponde a las autoridades competentes.";

export const AVISO_123 =
  "Si existe peligro inmediato para la vida o integridad de las personas, comunícate directamente con la línea 123. Este formulario no reemplaza los servicios de emergencia.";

export const AVISO_COMUNICADOS =
  "Las alertas oficiales solo pueden ser emitidas por la autoridad competente.";

/** Líneas de emergencia en Cali (cartilla y afiche de la campaña) */
export const LINEAS_EMERGENCIA = [
  { numero: "123", nombre: "Emergencias" },
  { numero: "119", nombre: "Bomberos" },
  { numero: "132", nombre: "Cruz Roja" },
  { numero: "144", nombre: "Defensa Civil" },
  { numero: "112", nombre: "Policía" },
] as const;

export type MomentoId = "riesgo" | "antes" | "durante" | "despues" | "mitos";

/** Agrupa las categorías de contenido por momento para la sección Aprende */
export const MOMENTOS: { id: MomentoId; nombre: string; detalle: string; categorias: string[] }[] = [
  { id: "riesgo", nombre: "Conocer el riesgo", detalle: "Por qué tiembla y qué significa", categorias: ["conocer-riesgo"] },
  { id: "antes", nombre: "Antes", detalle: "Prepárese hoy", categorias: ["antes-durante-despues", "riesgos-vivienda", "plan-familiar", "maleta", "poblacion-prioritaria", "organizacion-comunitaria"] },
  { id: "durante", nombre: "Durante", detalle: "Mientras tiembla", categorias: ["protegerse"] },
  { id: "despues", nombre: "Después", detalle: "Cuando deje de temblar", categorias: ["despues-sismo", "cuidado-emocional", "primeros-auxilios", "lineas-emergencia"] },
  { id: "mitos", nombre: "Mitos y verdades", detalle: "Lo que dice la ciencia", categorias: ["mitos"] },
];

/** Momento de una categoría; las categorías nuevas que cree el gestor caen en «Antes» */
export const momentoDeCategoria = (categoriaId: string): MomentoId =>
  MOMENTOS.find((m) => m.categorias.includes(categoriaId))?.id ?? "antes";

/** Sorteo para incentivar el registro: número de 3 cifras que juega con la lotería */
export const SORTEO = { loteria: "Lotería del Valle", fecha: null as string | null };
