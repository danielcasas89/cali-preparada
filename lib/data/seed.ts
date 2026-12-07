/**
 * Datos de demostración. TODOS los nombres, documentos, teléfonos, direcciones y cifras
 * son ficticios y no representan beneficiarios reales ni cifras oficiales.
 * Se generan con una semilla fija para que la demostración sea estable.
 */
import type {
  Actividad,
  CambioEstado,
  Ciudadano,
  Comunicado,
  ConfiguracionGeneral,
  Contenido,
  EstadoCaracterizacion,
  EstadoReporte,
  EventoAuditoria,
  Hogar,
  Kit,
  KitChecklist,
  NivelDano,
  PlanFamiliar,
  Reporte,
  TipoActividad,
  Usuario,
} from "@/types";
import { prng } from "@/lib/utils";
import {
  barriosSeed,
  categoriasContenidoSeed,
  comunasSeed,
  estadosReporteSeed,
  rolesSeed,
  tiposActividadSeed,
  tiposRiesgoSeed,
  tiposViviendaSeed,
} from "./catalogos";
import { MEDIOS_INFORMACION } from "./constants";

const rand = prng(20261204);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const chance = (p: number) => rand() < p;
const pad = (n: number, size: number) => String(n).padStart(size, "0");

const NOMBRES = [
  "María Fernanda", "Luz Dary", "Carlos Alberto", "Jhon Jairo", "Diana Patricia", "Luis Eduardo", "Ana Milena",
  "Jorge Iván", "Sandra Lorena", "Óscar Mauricio", "Gloria Inés", "Andrés Felipe", "Yamileth", "Wilson",
  "Martha Cecilia", "Juan David", "Leidy Johana", "Héctor Fabio", "Claudia Marcela", "Fredy Alexander",
  "Nubia Esperanza", "Edwin Ricardo", "Paola Andrea", "Harold", "Rosa Elvira", "Brayan Stiven",
];
const APELLIDOS = [
  "Ocampo", "Rivas", "Mosquera", "Valencia", "Cifuentes", "Hurtado", "Caicedo", "Angulo", "Restrepo", "Zapata",
  "Lozano", "Cuero", "Bermúdez", "Salazar", "Quiñónez", "Arboleda", "Vélez", "Murillo", "Giraldo", "Rengifo",
  "Castillo", "Grueso", "Potes", "Sinisterra",
];
const ENCUESTADORES = ["Jhon Fredy Valencia", "Leidy Tatiana Gómez", "Sebastián Muñoz", "Yuliana Carabalí"];

const fullName = () => `${pick(NOMBRES)} ${pick(APELLIDOS)} ${pick(APELLIDOS)}`;
const fakeDoc = () => `99${pad(between(0, 99999999), 8)}`;
const fakePhone = () => `3${between(0, 2)}${between(0, 9)} 555 ${pad(between(0, 9999), 4)}`;
const fakeAddress = () =>
  `${pick(["Calle", "Carrera", "Diagonal", "Transversal"])} ${between(1, 120)}${pick(["", "A", "B", "C"])} # ${between(1, 99)}-${between(1, 99)}`;

const barriosDe = (comunaId: string) => barriosSeed.filter((b) => b.comunaId === comunaId);
const comunaById = (id: string) => comunasSeed.find((c) => c.id === id)!;
const jitter = (comunaId: string) => {
  const c = comunaById(comunaId);
  return { lat: +(c.lat + (rand() - 0.5) * 0.012).toFixed(5), lng: +(c.lng + (rand() - 0.5) * 0.012).toFixed(5) };
};

/** Fecha ISO (YYYY-MM-DD) n días antes de la fecha de referencia de la semilla */
const REF = new Date("2026-12-04T12:00:00-05:00");
const daysAgo = (n: number, hour = 10) => {
  const d = new Date(REF.getTime() - n * 86400000);
  d.setHours(hour, between(0, 59), 0, 0);
  return d.toISOString();
};
const dateOnly = (iso: string) => iso.slice(0, 10);

// Comunas con mayor presencia de trabajo de campo en la demostración
const COMUNAS_FOCO = ["c3", "c9", "c19", "c20", "c1", "c2", "c10", "c13", "c18", "c8", "c15", "c21", "c4", "c11", "c22"];
const comunaPonderada = () => (chance(0.7) ? pick(COMUNAS_FOCO.slice(0, 8)) : pick(COMUNAS_FOCO));

/* ---------- Hogares (80) ---------- */

const CONDUCTAS_DURANTE = [
  "Salimos corriendo a la calle",
  "Nos agachamos y cubrimos bajo una mesa",
  "Nos quedamos quietos sin saber qué hacer",
  "Nos ubicamos junto a una columna",
  "Bajamos por las escaleras mientras temblaba",
];
const CONDUCTAS_FUTURAS = [
  "Agacharnos, cubrirnos y sujetarnos, y luego evacuar",
  "Ir al punto de encuentro acordado con la familia",
  "Esperar a que pase el movimiento y salir con la maleta",
  "No sabe con certeza",
];

function crearHogar(i: number): Hogar {
  const comunaId = comunaPonderada();
  const barrio = pick(barriosDe(comunaId));
  const integrantes = between(1, 7);
  const danos: NivelDano = pick(["ninguno", "leve", "leve", "moderado", "moderado", "grave"] as const);
  const estado: EstadoCaracterizacion = i < 6 ? "borrador" : chance(0.55) ? "verificada" : "completa";
  const preparado = chance(0.4);
  const fecha = daysAgo(between(2, 80), between(8, 16));
  return {
    id: `h${pad(i + 1, 4)}`,
    codigo: `HG-${pad(i + 1, 4)}`,
    jefeHogar: fullName(),
    documento: fakeDoc(),
    telefono: fakePhone(),
    comunaId,
    barrioId: barrio.id,
    direccion: fakeAddress(),
    tipoViviendaId: pick(["casa", "casa", "casa", "apartamento", "apartamento", "cuarto", "inquilinato"]),
    integrantes,
    ninos: Math.min(integrantes - 1, between(0, 3)),
    mayores: Math.min(integrantes, between(0, 2)),
    discapacidad: chance(0.18) ? 1 : 0,
    gestantes: chance(0.08) ? 1 : 0,
    cuidadoPermanente: chance(0.12) ? 1 : 0,
    danos,
    conceptoTecnico: danos !== "ninguno" && chance(0.45),
    evacuacion: danos === "grave" || (danos === "moderado" && chance(0.4)),
    residenciaActual: danos === "grave" ? pick(["familiares", "albergue", "arriendo"] as const) : "misma_vivienda",
    inscripcionRegistro: danos === "ninguno" ? "no" : pick(["si", "no", "en_tramite", "no_sabe"] as const),
    tienePlan: preparado,
    tienePuntoEncuentro: preparado || chance(0.25),
    tieneMaleta: preparado && chance(0.6),
    conoceRutas: chance(0.45),
    conoceLineas: chance(0.7),
    conductaDurante: pick(CONDUCTAS_DURANTE),
    conductaFutura: pick(CONDUCTAS_FUTURAS),
    mediosInformacion: MEDIOS_INFORMACION.filter(() => chance(0.35)).slice(0, 3).concat(chance(0.5) ? [] : ["WhatsApp"]).filter((v, idx, a) => a.indexOf(v) === idx),
    telefonoInteligente: chance(0.82),
    accesoInternet: chance(0.7),
    apoyoPsicosocial: danos !== "ninguno" && chance(0.4),
    ayudasTecnicas: chance(0.15),
    orientacionVivienda: danos === "moderado" || danos === "grave",
    consentimiento: estado !== "borrador" || chance(0.5),
    autorizaDatos: estado !== "borrador" || chance(0.5),
    estado,
    encuestador: pick(ENCUESTADORES),
    fechaEncuesta: dateOnly(fecha),
    ...jitter(comunaId),
    creado: fecha,
    actualizado: fecha,
  };
}

export const hogaresSeed: Hogar[] = Array.from({ length: 80 }, (_, i) => crearHogar(i)).sort((a, b) => b.creado.localeCompare(a.creado));

/* ---------- Ciudadanos (15) ---------- */

export const DEMO_CIUDADANO_ID = "ci001";

export const ciudadanosSeed: Ciudadano[] = [
  {
    id: DEMO_CIUDADANO_ID,
    nombres: "María Fernanda",
    apellidos: "Ocampo Rivas",
    tipoDocumento: "CC",
    numeroDocumento: "9912345678",
    telefono: "315 555 0142",
    email: "mariafernanda.demo@ejemplo.co",
    comunaId: "c3",
    barrioId: "b3-1",
    direccion: "Carrera 6 # 2-34",
    autorizaDatos: true,
    aceptaTerminos: true,
    fechaRegistro: daysAgo(40),
  },
  ...Array.from({ length: 14 }, (_, i): Ciudadano => {
    const comunaId = comunaPonderada();
    const nombre = pick(NOMBRES);
    return {
      id: `ci${pad(i + 2, 3)}`,
      nombres: nombre,
      apellidos: `${pick(APELLIDOS)} ${pick(APELLIDOS)}`,
      tipoDocumento: chance(0.9) ? "CC" : "CE",
      numeroDocumento: fakeDoc(),
      telefono: fakePhone(),
      email: `${nombre.split(" ")[0].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}${between(10, 99)}.demo@ejemplo.co`,
      comunaId,
      barrioId: pick(barriosDe(comunaId)).id,
      direccion: fakeAddress(),
      autorizaDatos: true,
      aceptaTerminos: true,
      fechaRegistro: daysAgo(between(1, 75)),
    };
  }),
];

export const planesSeed: PlanFamiliar[] = [
  {
    id: DEMO_CIUDADANO_ID,
    direccion: "Carrera 6 # 2-34, San Antonio",
    integrantes: 4,
    apoyoEspecial: "Abuela de 78 años con movilidad reducida",
    contactoPrincipal: { nombre: "Julián Ocampo", telefono: "316 555 0198", parentesco: "Hermano" },
    contactoAlterno: { nombre: "", telefono: "", parentesco: "" },
    puntoEncuentroBarrio: "Parque de San Antonio, frente a la capilla",
    puntoEncuentroExterno: "",
    rutaEvacuacion: "",
    informacionAdicional: "",
    actualizado: daysAgo(12),
  },
];

export const checklistsSeed: KitChecklist[] = [
  {
    id: DEMO_CIUDADANO_ID,
    items: { morral: true, linterna: true, pito: false, botiquin: true, manta: false, poncho: true, bolsa: false, tapabocas: true, gel: true, agua: false, alimentos: false, medicamentos: true, documentos: false },
    ultimaRevision: daysAgo(48),
  },
];

/* ---------- Reportes ciudadanos (12) ---------- */

const RUTA: EstadoReporte[] = ["recibido", "en_revision", "validado", "en_gestion", "cerrado"];
const REVISORES = ["Diana Marcela Cifuentes", "Carlos Andrés Mejía"];
const DESCRIPCIONES: Record<string, string[]> = {
  grietas: [
    "Aparecieron grietas diagonales en la pared de la sala después del temblor. Se han ido ampliando.",
    "La columna del garaje tiene una fisura larga y se cae el pañete.",
  ],
  muros: [
    "El muro de la casa vecina está inclinado hacia el andén por donde pasan niños al colegio.",
    "Parte de la fachada de un edificio antiguo tiene ladrillos sueltos sobre la acera.",
  ],
  postes: ["Un poste quedó inclinado y los cables están más bajos de lo normal.", "Poste de concreto con la base agrietada junto al paradero."],
  escapes: ["Se siente olor a gas en la esquina desde hace dos días.", "Fuga de agua constante en la vía, el pavimento se está hundiendo."],
  otros: ["Un tanque elevado quedó desplazado sobre la terraza del vecino.", "Árbol grande inclinado sobre la vivienda después del movimiento."],
};

function crearReporte(i: number): Reporte {
  const comunaId = i < 3 ? "c3" : comunaPonderada();
  const tipo = pick(tiposRiesgoSeed).id;
  const dias = between(1, 50);
  const finalIdx = i % 6 === 5 ? -1 : Math.min(RUTA.length - 1, Math.floor(rand() * (dias > 25 ? 5 : 3)));
  const historial: CambioEstado[] = [{ id: `hx${i}-0`, fecha: daysAgo(dias, 9), autor: "Portal ciudadano", de: null, a: "recibido" }];
  const responsable = pick(REVISORES);
  let estado: EstadoReporte = "recibido";
  if (finalIdx === -1) {
    historial.push({ id: `hx${i}-1`, fecha: daysAgo(dias - 1, 11), autor: responsable, de: "recibido", a: "en_revision" });
    historial.push({ id: `hx${i}-2`, fecha: daysAgo(Math.max(0, dias - 2), 15), autor: responsable, de: "en_revision", a: "descartado", nota: "Reporte duplicado de un caso ya radicado." });
    estado = "descartado";
  } else {
    for (let s = 1; s <= finalIdx; s++) {
      historial.push({ id: `hx${i}-${s}`, fecha: daysAgo(Math.max(0, dias - s * 2), 10 + s), autor: responsable, de: RUTA[s - 1], a: RUTA[s] });
    }
    estado = RUTA[Math.max(0, finalIdx)];
  }
  return {
    id: `r${pad(i + 1, 3)}`,
    radicado: `CP-2026-${pad(140 + i * 7, 6)}`,
    tipoRiesgoId: tipo,
    descripcion: pick(DESCRIPCIONES[tipo]),
    comunaId,
    barrioId: i < 3 ? "b3-1" : pick(barriosDe(comunaId)).id,
    direccion: fakeAddress(),
    fecha: historial[0].fecha,
    estado,
    ciudadanoId: i < 3 ? DEMO_CIUDADANO_ID : `ci${pad(between(2, 15), 3)}`,
    responsable: estado === "recibido" ? undefined : responsable,
    observaciones:
      estado === "recibido"
        ? []
        : [{ id: `ob${i}`, autor: responsable, texto: "Se contactó al ciudadano para confirmar la ubicación exacta.", fecha: historial[1]?.fecha ?? historial[0].fecha }],
    historial,
    ...jitter(comunaId),
  };
}

export const reportesSeed: Reporte[] = Array.from({ length: 12 }, (_, i) => crearReporte(i)).sort((a, b) => b.fecha.localeCompare(a.fecha));

/* ---------- Actividades (44) ---------- */

const MIO = ["Terminal Andrés Sanín", "Estación Universidades", "Terminal Menga", "Estación Torre de Cali", "Estación Centro", "Terminal Paso del Comercio", "Estación Calipso", "Estación Chiminangos"];
const BULEVARES = ["Bulevar del Río", "Bulevar de Oriente", "Bulevar de la Avenida Sexta"];
const CC = ["Centro comercial zona norte", "Centro comercial zona sur", "Centro comercial zona oriente"];
const LUGARES_TALLER = ["Salón comunal", "Caseta comunal", "Institución educativa", "Parroquia del barrio"];
const RESPONSABLES = ["Natalia Arango", "Camilo Ospina", "Yesenia Mina", "Ricardo Lenis"];

function crearActividad(i: number): Actividad {
  const tipo: TipoActividad = pick(["taller", "taller", "taller", "mio", "mio", "mio", "bulevar", "centro_comercial"] as const);
  const futura = i >= 40;
  const dias = futura ? -between(3, 14) : between(1, 84);
  const comunaId = comunaPonderada();
  const barrio = pick(barriosDe(comunaId)).nombre;
  const ubicacion = tipo === "taller" ? `${pick(LUGARES_TALLER)} ${barrio}` : tipo === "mio" ? pick(MIO) : tipo === "bulevar" ? pick(BULEVARES) : pick(CC);
  const estado = futura ? "programada" : chance(0.06) ? "cancelada" : "realizada";
  const participantes = estado !== "realizada" ? 0 : tipo === "taller" ? between(18, 38) : tipo === "mio" ? between(700, 1500) : between(900, 2200);
  const nombres: Record<TipoActividad, string> = {
    taller: "Taller: preparación familiar ante sismos",
    mio: "Jornada informativa en el MIO",
    bulevar: "Campaña “Cali se prepara” en bulevar",
    centro_comercial: "Punto informativo en centro comercial",
  };
  return {
    id: `a${pad(i + 1, 3)}`,
    tipoId: tipo,
    nombre: nombres[tipo],
    fecha: dateOnly(daysAgo(dias)),
    comunaId,
    ubicacion,
    responsable: pick(RESPONSABLES),
    participantes,
    observaciones: estado === "cancelada" ? "Reprogramada por condiciones de lluvia." : estado === "programada" ? "" : "Se entregó material educativo impreso.",
    estado,
  };
}

export const actividadesSeed: Actividad[] = Array.from({ length: 44 }, (_, i) => crearActividad(i)).sort((a, b) => b.fecha.localeCompare(a.fecha));

/* ---------- Kits (inventario de 125) ---------- */

const elegibles = hogaresSeed.filter((h) => h.estado !== "borrador" && (h.danos === "grave" || h.danos === "moderado" || h.cuidadoPermanente > 0 || h.discapacidad > 0));
const otrosElegibles = hogaresSeed.filter((h) => h.estado !== "borrador" && !elegibles.includes(h));
const beneficiarios = [...elegibles, ...otrosElegibles];

export const kitsSeed: Kit[] = Array.from({ length: 125 }, (_, i): Kit => {
  const base: Kit = { id: `k${pad(i + 1, 3)}`, codigo: `KIT-${pad(i + 1, 3)}`, estado: "disponible" };
  const hogar = beneficiarios[i];
  if (i < 41 && hogar) {
    const fecha = dateOnly(daysAgo(between(2, 45)));
    return {
      ...base,
      estado: "entregado",
      hogarId: hogar.id,
      beneficiario: hogar.jefeHogar,
      fechaEntrega: fecha,
      responsable: pick(RESPONSABLES),
      actaNumero: `ACTA-${pad(i + 1, 4)}`,
      observaciones: chance(0.3) ? "Se explicó el uso de cada elemento del kit." : "",
    };
  }
  if (i < 52 && hogar) {
    return { ...base, estado: "asignado", hogarId: hogar.id, beneficiario: hogar.jefeHogar, responsable: pick(RESPONSABLES), observaciones: "Pendiente coordinar fecha de entrega." };
  }
  return base;
});

/* ---------- Contenidos (10) ---------- */

const contenido = (id: string, categoriaId: string, titulo: string, descripcion: string, cuerpo: string, descargable = true, dias = 30): Contenido => ({
  id,
  titulo,
  descripcion,
  cuerpo,
  categoriaId,
  descargable,
  publicado: true,
  fecha: dateOnly(daysAgo(dias)),
});

export const contenidosSeed: Contenido[] = [
  contenido("ct01", "antes-durante-despues", "Antes, durante y después de un sismo", "Una guía general para entender qué hacer en cada momento.",
    "Antes: conozca su vivienda, identifique lugares seguros y acuerde con su familia un punto de encuentro.\n\nDurante: conserve la calma y protéjase en el lugar donde se encuentra.\n\nDespués: revise si hay personas lesionadas, evite usar ascensores y siga la información de las autoridades.", true, 60),
  contenido("ct02", "protegerse", "Agacharse, cubrirse y sujetarse", "Tres acciones sencillas para protegerse mientras dura el movimiento.",
    "Agáchese para no caer, cubra su cabeza y cuello con los brazos o bajo un mueble resistente, y sujétese hasta que el movimiento termine.\n\nAléjese de ventanas, espejos y objetos que puedan caer.", true, 55),
  contenido("ct03", "riesgos-vivienda", "Cómo identificar riesgos en la vivienda", "Señales que vale la pena revisar en paredes, techos y objetos pesados.",
    "Observe si hay fisuras nuevas en muros o columnas, puertas que no cierran o pisos desnivelados.\n\nAsegure muebles altos a la pared y ubique los objetos pesados en las partes bajas.\n\nAnte daños visibles, solicite una valoración técnica por los canales autorizados.", true, 48),
  contenido("ct04", "plan-familiar", "Paso a paso para su plan familiar", "Organice a su familia con roles, contactos y puntos de encuentro.",
    "Reúna a todos los integrantes del hogar y acuerden quién hace qué.\n\nDefinan un punto de encuentro cerca de la casa y otro fuera del barrio.\n\nAnoten contactos de emergencia y practiquen la ruta de salida.", true, 40),
  contenido("ct05", "maleta", "Su maleta de emergencia", "Elementos básicos para las primeras horas después de una emergencia.",
    "Prepare un morral con agua, alimentos no perecederos, linterna, pito, botiquín, copias de documentos y medicamentos personales.\n\nRevise su contenido periódicamente y reemplace lo que esté vencido.", true, 35),
  contenido("ct06", "primeros-auxilios", "Primeros auxilios básicos", "Acciones iniciales mientras llega la ayuda especializada.",
    "Verifique que el lugar sea seguro antes de ayudar.\n\nLlame a la línea 123 y siga las indicaciones del operador.\n\nEste contenido es una orientación general de demostración y no reemplaza un curso certificado de primeros auxilios.", false, 28),
  contenido("ct07", "cuidado-emocional", "Cuidado emocional después de un sismo", "Es normal sentir miedo o ansiedad. Hablarlo ayuda.",
    "Permítase expresar lo que siente y escuche a los demás, especialmente a niños y personas mayores.\n\nMantenga rutinas sencillas y busque apoyo profesional si el malestar persiste.", true, 21),
  contenido("ct08", "poblacion-prioritaria", "Protección de niños, personas mayores y con discapacidad", "Incluya en su plan las necesidades de cada integrante.",
    "Asigne a una persona adulta el acompañamiento de cada niño, persona mayor o persona con discapacidad.\n\nTenga a mano ayudas técnicas, medicamentos y la información médica necesaria.", true, 18),
  contenido("ct09", "organizacion-comunitaria", "Organización comunitaria para la preparación", "Cómo trabajar con vecinos y líderes del barrio.",
    "Identifiquen en la cuadra a las personas que requieren apoyo especial.\n\nConformen grupos de vecinos para compartir información y practicar simulacros.", false, 12),
  contenido("ct10", "lineas-emergencia", "Líneas de emergencia", "Números para tener siempre a la mano.",
    "Línea única de emergencias: 123.\n\nGuarde estos números en su celular y en un lugar visible de la casa. Verifique los números vigentes en los canales oficiales.", true, 6),
];

/* ---------- Comunicados (5) ---------- */

export const comunicadosSeed: Comunicado[] = [
  { id: "cm01", titulo: "Revise su maleta de emergencia este fin de semana", mensaje: "Le invitamos a revisar los elementos de su maleta y reemplazar el agua y los alimentos próximos a vencer. Use la lista de verificación del portal.", categoria: "prevencion", fechaPublicacion: dateOnly(daysAgo(2)), audiencia: "todos", estado: "publicado" },
  { id: "cm02", titulo: "Talleres de preparación en el centro histórico", mensaje: "Durante diciembre se realizarán talleres de preparación familiar en salones comunales de la Comuna 3. Consulte fechas con su junta de acción comunal.", categoria: "comuna", fechaPublicacion: dateOnly(daysAgo(4)), audiencia: "c3", estado: "publicado" },
  { id: "cm03", titulo: "Campaña “Cali se prepara” en estaciones del MIO", mensaje: "Equipos del programa estarán en estaciones y terminales del MIO compartiendo información sobre el plan familiar de emergencia.", categoria: "campana", fechaPublicacion: dateOnly(daysAgo(9)), audiencia: "todos", estado: "publicado" },
  { id: "cm04", titulo: "Cómo funciona el reporte ciudadano de riesgos", mensaje: "Los reportes enviados por la plataforma son revisados por el equipo del programa. No reemplazan la línea 123 ante una emergencia.", categoria: "institucional", fechaPublicacion: dateOnly(daysAgo(15)), audiencia: "todos", estado: "publicado" },
  { id: "cm05", titulo: "Simulacro barrial en Siloé", mensaje: "Borrador: convocatoria al simulacro barrial con participación de líderes comunitarios.", categoria: "comuna", fechaPublicacion: dateOnly(daysAgo(-6)), audiencia: "c20", estado: "borrador" },
];

/* ---------- Usuarios (6) ---------- */

export const usuariosSeed: Usuario[] = [
  { id: "u1", nombre: "Laura Restrepo Gil", email: "laura.restrepo@demo.caliprepara.co", cargo: "Administradora de plataforma", rolId: "admin_tecnico", activo: true, ultimoAcceso: daysAgo(0, 8) },
  { id: "u2", nombre: "Carlos Andrés Mejía", email: "carlos.mejia@demo.caliprepara.co", cargo: "Coordinador del programa", rolId: "admin_institucional", activo: true, ultimoAcceso: daysAgo(0, 9) },
  { id: "u3", nombre: "Diana Marcela Cifuentes", email: "diana.cifuentes@demo.caliprepara.co", cargo: "Profesional de gestión del riesgo", rolId: "gestor_reportes", activo: true, ultimoAcceso: daysAgo(1, 15) },
  { id: "u4", nombre: "Jhon Fredy Valencia", email: "jhon.valencia@demo.caliprepara.co", cargo: "Digitador de encuestas", rolId: "gestor_caracterizacion", activo: true, ultimoAcceso: daysAgo(1, 11) },
  { id: "u5", nombre: "Paola Andrea Rincón", email: "paola.rincon@demo.caliprepara.co", cargo: "Comunicadora social", rolId: "gestor_contenidos", activo: true, ultimoAcceso: daysAgo(3, 10) },
  { id: "u6", nombre: "Andrés Felipe Lozano", email: "andres.lozano@demo.caliprepara.co", cargo: "Interventoría", rolId: "consulta", activo: false, ultimoAcceso: daysAgo(21, 14) },
];

/* ---------- Auditoría (15) ---------- */

const ev = (n: number, usuario: string, accion: string, modulo: string, descripcion: string, dias: number, hora: number): EventoAuditoria => ({
  id: `ev${pad(n, 3)}`,
  usuario,
  accion,
  modulo,
  fecha: daysAgo(dias, hora),
  descripcion,
});

export const auditoriaSeed: EventoAuditoria[] = [
  ev(1, "Carlos Andrés Mejía", "Inicio de sesión", "Sistema", "Acceso al panel administrativo", 0, 8),
  ev(2, "Carlos Andrés Mejía", "Publicación", "Comunicaciones", "Publicó el comunicado «Revise su maleta de emergencia este fin de semana»", 2, 9),
  ev(3, "Diana Marcela Cifuentes", "Cambio de estado", "Reportes ciudadanos", `Reporte ${reportesSeed[0].radicado} pasó a En revisión`, 2, 11),
  ev(4, "Jhon Fredy Valencia", "Creación", "Caracterización", `Registró el hogar ${hogaresSeed[0].codigo}`, 2, 14),
  ev(5, "Jhon Fredy Valencia", "Edición", "Caracterización", `Actualizó la encuesta del hogar ${hogaresSeed[3].codigo}`, 3, 10),
  ev(6, "Carlos Andrés Mejía", "Entrega", "Kits", "Registró la entrega del kit KIT-012", 4, 15),
  ev(7, "Paola Andrea Rincón", "Publicación", "Comunicaciones", "Publicó el comunicado «Talleres de preparación en el centro histórico»", 4, 11),
  ev(8, "Carlos Andrés Mejía", "Creación", "Actividades", "Registró una jornada informativa en el MIO", 5, 16),
  ev(9, "Paola Andrea Rincón", "Publicación", "Contenidos", "Publicó el contenido «Líneas de emergencia»", 6, 9),
  ev(10, "Diana Marcela Cifuentes", "Observación", "Reportes ciudadanos", "Agregó una observación interna a un reporte", 7, 10),
  ev(11, "Laura Restrepo Gil", "Edición", "Usuarios", "Desactivó al usuario Andrés Felipe Lozano", 8, 17),
  ev(12, "Laura Restrepo Gil", "Edición", "Catálogos", "Actualizó la descripción del tipo de riesgo «Postes o redes afectadas»", 10, 12),
  ev(13, "Diana Marcela Cifuentes", "Cambio de estado", "Reportes ciudadanos", "Descartó un reporte duplicado", 12, 15),
  ev(14, "Carlos Andrés Mejía", "Exportación", "Informes", "Exportó el reporte de hogares caracterizados (CSV)", 14, 9),
  ev(15, "Laura Restrepo Gil", "Creación", "Usuarios", "Creó al usuario Paola Andrea Rincón", 20, 10),
];

/* ---------- Configuración ---------- */

export const configuracionSeed: ConfiguracionGeneral = {
  nombrePlataforma: "CALI PREPARADA",
  entidadResponsable: "Alcaldía de Santiago de Cali · Secretaría de Gestión del Riesgo (demostración)",
  correoContacto: "contacto@demo.caliprepara.co",
  telefonoContacto: "(602) 555 0100",
  textoBienvenida: "Prepararnos hoy puede salvar vidas mañana",
  colorInstitucional: "#004884",
  estadoEntorno: "demostracion",
};

export const seedData = {
  ciudadanos: ciudadanosSeed,
  planes: planesSeed,
  checklists: checklistsSeed,
  reportes: reportesSeed,
  hogares: hogaresSeed,
  actividades: actividadesSeed,
  kits: kitsSeed,
  contenidos: contenidosSeed,
  comunicados: comunicadosSeed,
  usuarios: usuariosSeed,
  roles: rolesSeed,
  auditoria: auditoriaSeed,
  comunas: comunasSeed,
  barrios: barriosSeed,
  tiposRiesgo: tiposRiesgoSeed,
  tiposVivienda: tiposViviendaSeed,
  categoriasContenido: categoriasContenidoSeed,
  estadosReporte: estadosReporteSeed,
  tiposActividad: tiposActividadSeed,
};
