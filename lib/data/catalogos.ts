import type { Barrio, CatalogoItem, Comuna, ModuloKey, NivelPermiso, Rol } from "@/types";

// Centroides aproximados por comuna, solo para visualización demostrativa.
const COMUNAS_BASE: [number, number, number, string[]][] = [
  [1, 3.4485, -76.5605, ["Terrón Colorado", "Vista Hermosa", "Aguacatal"]],
  [2, 3.4685, -76.5340, ["Santa Mónica Residencial", "Granada", "Juanambú", "Versalles"]],
  [3, 3.4510, -76.5365, ["San Antonio", "San Nicolás", "El Calvario", "San Pedro"]],
  [4, 3.4700, -76.5130, ["Salomia", "Popular", "Manzanares"]],
  [5, 3.4755, -76.4960, ["El Sena", "Los Andes", "Torres de Comfandi"]],
  [6, 3.4860, -76.4860, ["Floralia", "Petecuy", "San Luis"]],
  [7, 3.4580, -76.4830, ["Alfonso López", "Puerto Mallarino", "Siete de Agosto"]],
  [8, 3.4430, -76.5040, ["Villacolombia", "El Troncal", "Benjamín Herrera"]],
  [9, 3.4370, -76.5225, ["Alameda", "Obrero", "Sucre"]],
  [10, 3.4150, -76.5250, ["El Guabal", "Departamental", "Santa Elena"]],
  [11, 3.4250, -76.5060, ["San Carlos", "Aguablanca", "La Independencia"]],
  [12, 3.4330, -76.4950, ["Nueva Floresta", "El Rodeo", "Villanueva"]],
  [13, 3.4240, -76.4810, ["El Poblado I", "Ulpiano Lloreda", "El Vergel"]],
  [14, 3.4125, -76.4680, ["Manuela Beltrán", "Alirio Mora Beltrán", "Puertas del Sol"]],
  [15, 3.4030, -76.4820, ["Mojica", "El Retiro", "El Vallado"]],
  [16, 3.3985, -76.5010, ["Mariano Ramos", "Unión de Vivienda Popular", "Antonio Nariño"]],
  [17, 3.3810, -76.5225, ["El Ingenio", "Caney", "Ciudadela Comfandi"]],
  [18, 3.3700, -76.5500, ["Meléndez", "Alto Nápoles", "Los Chorros"]],
  [19, 3.4200, -76.5440, ["San Fernando", "El Lido", "Tequendama"]],
  [20, 3.4300, -76.5600, ["Siloé", "Belisario Caicedo", "Lleras Camargo"]],
  [21, 3.4320, -76.4680, ["Desepaz", "Potrero Grande", "Calimío Desepaz"]],
  [22, 3.3460, -76.5350, ["Ciudad Jardín", "Ciudad Campestre", "Cañasgordas"]],
];

export const comunasSeed: Comuna[] = COMUNAS_BASE.map(([n, lat, lng]) => ({
  id: `c${n}`,
  numero: n,
  nombre: `Comuna ${n}`,
  activo: true,
  lat,
  lng,
}));

export const barriosSeed: Barrio[] = COMUNAS_BASE.flatMap(([n, , , barrios]) =>
  barrios.map((nombre, i) => ({ id: `b${n}-${i + 1}`, comunaId: `c${n}`, nombre, activo: true })),
);

const item = (id: string, nombre: string, descripcion?: string): CatalogoItem => ({ id, nombre, descripcion, activo: true });

export const tiposRiesgoSeed: CatalogoItem[] = [
  item("grietas", "Grietas en vivienda o edificación", "Fisuras visibles en muros, columnas o placas"),
  item("muros", "Muros o fachadas en peligro", "Elementos con riesgo de caída hacia la vía o predios vecinos"),
  item("postes", "Postes o redes afectadas", "Postes inclinados, cables caídos o en riesgo"),
  item("escapes", "Escapes de gas o agua", "Olor a gas o fugas de agua por tuberías afectadas"),
  item("otros", "Otros riesgos", "Situaciones no contempladas en las categorías anteriores"),
];

export const tiposViviendaSeed: CatalogoItem[] = [
  item("casa", "Casa"),
  item("apartamento", "Apartamento"),
  item("cuarto", "Cuarto o habitación"),
  item("inquilinato", "Inquilinato"),
  item("otro", "Otro tipo de vivienda"),
];

export const categoriasContenidoSeed: CatalogoItem[] = [
  item("conocer-riesgo", "Conocer el riesgo"),
  item("antes-durante-despues", "Antes, durante y después de un sismo"),
  item("protegerse", "Cómo protegerse durante un sismo"),
  item("riesgos-vivienda", "Riesgos en la vivienda"),
  item("plan-familiar", "Plan familiar"),
  item("maleta", "Maleta de emergencia"),
  item("primeros-auxilios", "Primeros auxilios básicos"),
  item("cuidado-emocional", "Cuidado emocional"),
  item("poblacion-prioritaria", "Niños, personas mayores y con discapacidad"),
  item("organizacion-comunitaria", "Organización comunitaria"),
  item("lineas-emergencia", "Líneas de emergencia"),
  item("despues-sismo", "Qué hacer después de un sismo"),
  item("mitos", "Mitos y verdades"),
];

export const estadosReporteSeed: CatalogoItem[] = [
  item("recibido", "Recibido", "El reporte ingresó a la plataforma"),
  item("en_revision", "En revisión", "Un funcionario está verificando la información"),
  item("validado", "Validado", "La situación fue confirmada para gestión"),
  item("en_gestion", "En gestión", "Se están adelantando acciones con la entidad competente"),
  item("cerrado", "Cerrado", "El caso fue atendido y cerrado"),
  item("descartado", "Descartado", "No corresponde a una situación de riesgo o está duplicado"),
];

export const tiposActividadSeed: CatalogoItem[] = [
  item("taller", "Taller comunitario", "Formación barrial: cuenta personas capacitadas"),
  item("mio", "Intervención en estación o terminal del MIO", "Cuenta personas impactadas estimadas"),
  item("bulevar", "Campaña en bulevar", "Cuenta personas impactadas estimadas"),
  item("centro_comercial", "Campaña en centro comercial", "Cuenta personas impactadas estimadas"),
];

/* ---------- Roles ---------- */

const ALL: ModuloKey[] = [
  "dashboard", "hogares", "mapa", "reportes", "actividades", "kits", "contenidos",
  "comunicaciones", "informes", "usuarios", "roles", "catalogos", "auditoria", "configuracion",
];

function permisos(base: NivelPermiso, overrides: Partial<Record<ModuloKey, NivelPermiso>> = {}) {
  return Object.fromEntries(ALL.map((m) => [m, overrides[m] ?? base])) as Record<ModuloKey, NivelPermiso>;
}

const sinTecnico = { usuarios: "ninguno", roles: "ninguno", catalogos: "ninguno", auditoria: "ninguno", configuracion: "ninguno" } as const;

export const rolesSeed: Rol[] = [
  {
    id: "admin_tecnico",
    nombre: "Administrador técnico",
    descripcion: "Gestiona usuarios, roles, catálogos, parámetros y auditoría de la plataforma.",
    permisos: permisos("total"),
    bloqueado: true,
  },
  {
    id: "admin_institucional",
    nombre: "Administrador institucional",
    descripcion: "Acceso total a los módulos de gestión del programa.",
    permisos: permisos("total", { ...sinTecnico, auditoria: "lectura" }),
  },
  {
    id: "gestor_reportes",
    nombre: "Gestor de reportes",
    descripcion: "Revisa y gestiona los reportes ciudadanos.",
    permisos: permisos("lectura", { ...sinTecnico, reportes: "total", hogares: "ninguno", kits: "ninguno" }),
  },
  {
    id: "gestor_caracterizacion",
    nombre: "Gestor de caracterización",
    descripcion: "Digita y actualiza las encuestas de caracterización de hogares.",
    permisos: permisos("lectura", { ...sinTecnico, hogares: "total", kits: "total", reportes: "ninguno" }),
  },
  {
    id: "gestor_contenidos",
    nombre: "Gestor de contenidos",
    descripcion: "Publica contenidos educativos y comunicados.",
    permisos: permisos("lectura", { ...sinTecnico, contenidos: "total", comunicaciones: "total", hogares: "ninguno", kits: "ninguno", reportes: "ninguno", mapa: "ninguno" }),
  },
  {
    id: "consulta",
    nombre: "Consulta",
    descripcion: "Solo lectura de indicadores e información de gestión.",
    permisos: permisos("lectura", sinTecnico),
  },
];
