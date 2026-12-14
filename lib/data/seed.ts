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

/* ---------- Contenidos (basados en la cartilla y el folleto de la campaña) ---------- */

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
  // Conocer el riesgo
  contenido("ct11", "conocer-riesgo", "¿Por qué tiembla en Cali?", "Tres placas tectónicas, varias fallas y seis microzonas sísmicas.",
    "Un sismo es la liberación repentina de energía acumulada en el interior de la Tierra. Esa energía viaja en ondas y hace vibrar el suelo que pisamos.\n\nEl Valle del Cauca está donde se encuentran tres placas tectónicas: Nazca, Suramericana y Caribe. La región también la cruzan sistemas de fallas como Cauca-Almaguer, Cali-Patía y Dagua-Calima.\n\nCali está clasificada con amenaza sísmica alta en los estudios oficiales. No es para vivir con miedo: es para vivir preparados.\n\nLa ciudad tiene seis microzonas sísmicas, de los cerros a la llanura aluvial. Un mismo sismo se siente distinto según el suelo y la forma en que está construida cada edificación.\n\nFuentes: Servicio Geológico Colombiano · Microzonificación sísmica de Santiago de Cali.", true, 62),
  contenido("ct12", "conocer-riesgo", "Magnitud, intensidad y réplicas", "Las palabras clave para entender un boletín del Servicio Geológico Colombiano.",
    "Magnitud: la energía que liberó el sismo. Es un solo valor para todo el evento.\n\nIntensidad: cómo se sintió y qué daños dejó en cada lugar. Cambia de un barrio a otro.\n\nEpicentro: el punto de la superficie ubicado justo encima de donde se originó el sismo.\n\nRéplicas: sismos que siguen a uno fuerte durante días, semanas o meses. Suelen ser menores, pero pueden derribar estructuras que quedaron debilitadas.\n\nFuente: Servicio Geológico Colombiano.", false, 61),
  // Antes
  contenido("ct01", "antes-durante-despues", "Antes, durante y después de un sismo", "Una guía general para saber qué hacer en cada momento.",
    "Antes: haz tu plan familiar, elige un punto de encuentro, ten la maleta lista, asegura los muebles altos y aprende a cerrar el gas, el agua y la energía.\n\nDurante: agáchate, cúbrete y sujétate. Aléjate de ventanas, vidrios y fachadas. No corras, no uses el ascensor y no salgas por las ventanas.\n\nDespués: sal con calma hacia el punto de encuentro, revisa si hay heridos y llama al 123, no vuelvas a entrar si hay daños, usa mensajes de texto y sigue solo las fuentes oficiales.", true, 60),
  contenido("ct03", "riesgos-vivienda", "Prepara tu vivienda", "Fija los muebles, despeja las salidas y revisa si tu casa cumple la norma.",
    "Identifica los lugares seguros: bajo mesas firmes o junto a muros interiores, lejos de las ventanas.\n\nFija a la pared estanterías, televisores, cilindros y calentadores. No cuelgues objetos pesados sobre camas y sofás.\n\nAprende a cerrar las llaves del gas y del agua y a bajar los tacos de la luz.\n\nMantén despejados pasillos, escaleras y salidas.\n\nSi tu casa se construyó o se amplió sin ingeniero, pide una revisión. Toda obra debe cumplir la norma sismorresistente NSR-10.", true, 48),
  contenido("ct04", "plan-familiar", "Tu plan familiar", "Dos puntos de encuentro, un contacto fuera de Cali y quién hace qué.",
    "Acuerden dos puntos de encuentro: uno cerca de casa y otro fuera del barrio.\n\nElijan un contacto fuera de Cali al que todos le cuenten cómo están.\n\nRepartan tareas: quién cierra el gas, quién acompaña a los niños y a las personas mayores, quién lleva la mascota.\n\nGuarden copia de los documentos en una bolsa plástica y en la nube.\n\nPractiquen: hagan un simulacro en casa dos veces al año y conozcan el plan de emergencia del colegio, del trabajo y del conjunto.\n\nCon tu cuenta puedes llenar el plan aquí en el portal y tenerlo siempre a mano.", true, 40),
  contenido("ct05", "maleta", "Tu maleta de emergencia", "Los 12 elementos para las primeras 72 horas.",
    "Una por hogar, liviana y cerca de la salida. Debe alcanzar para las primeras 72 horas.\n\nAgua potable para tres días · alimentos no perecederos y abrelatas · botiquín · medicamentos de uso permanente con copia de la fórmula · linterna con pilas de repuesto (no uses velas) · radio de pilas · pito · copias de documentos en bolsa plástica · efectivo en billetes pequeños · cargador y batería portátil · ropa, cobija, tapabocas y aseo · copia de las llaves y teléfonos anotados en papel.\n\nSegún tu hogar, agrega: pañales y leche de fórmula para bebés; gafas, audífonos y pilas para personas mayores; alimento, correa y carné de vacunas para mascotas.\n\nRevísala cada seis meses: cambia el agua, los alimentos, las pilas y los medicamentos vencidos. Junto a la cama, deja unos zapatos cerrados y una linterna.", true, 35),
  contenido("ct08", "poblacion-prioritaria", "Que nadie se quede atrás", "Niños, personas mayores y con discapacidad: quién los acompaña.",
    "Si en tu hogar hay niños, personas mayores o personas con discapacidad, el plan debe decir quién las acompaña y qué necesitan: medicamentos, gafas, audífonos, bastón o silla de ruedas.\n\nHabla con tus vecinos y acuerden cómo apoyarse.\n\nLa gestión del riesgo es responsabilidad de las autoridades y de todos los habitantes del país (Ley 1523 de 2012).", true, 18),
  contenido("ct09", "organizacion-comunitaria", "Organízate con tus vecinos", "Cómo prepararse en comunidad con los líderes del barrio.",
    "Identifiquen en la cuadra a las personas que necesitan apoyo especial.\n\nArmen grupos de vecinos para compartir información y practicar simulacros juntos.", false, 12),
  // Durante
  contenido("ct02", "protegerse", "Agáchate, cúbrete y sujétate", "Los tres pasos que debes tener practicados.",
    "Un sismo fuerte dura segundos. No hay tiempo de pensar: hay que haberlo practicado.\n\n1. Agáchate: baja al suelo sobre manos y rodillas antes de que el sismo te tumbe.\n\n2. Cúbrete: protege cabeza y cuello bajo una mesa firme. Si no hay, pégate a un muro interior.\n\n3. Sujétate: agárrate de la mesa y quédate ahí hasta que el movimiento termine.\n\nMientras tiembla, no corras, no uses el ascensor, no te pares bajo el marco de la puerta, no salgas al balcón y no empujes a nadie.", true, 55),
  contenido("ct13", "protegerse", "Según dónde estés", "En casa, en un edificio alto, en la calle, manejando, en el MIO o en silla de ruedas.",
    "En casa o en el trabajo: quédate adentro, lejos de ventanas y de objetos que puedan caer.\n\nEn un edificio alto: no corras a las escaleras ni uses el ascensor. Evacúa cuando deje de moverse.\n\nEn la calle: ve a un espacio abierto, lejos de fachadas, postes, cables y árboles.\n\nManejando: baja la velocidad y detente lejos de postes y vallas. Si estás en un puente, sigue hasta salir de él.\n\nEn el MIO o entre mucha gente: sujétate, cubre tu cabeza y no corras hacia las puertas.\n\nEn silla de ruedas: ubícate junto a un muro interior, frena las ruedas y cubre cabeza y cuello.", true, 54),
  // Después
  contenido("ct14", "despues-sismo", "Qué hacer y qué no después de un sismo", "Gas, cables caídos, réplicas, mensajes de texto y rumores.",
    "Qué hacer: revisa cómo estás tú y cómo están los demás. Si es seguro, cierra el gas, el agua y la luz antes de salir. Evacúa por las escaleras, con tu maleta, hasta el punto de encuentro. Escribe mensajes de texto en vez de llamar. Revisa columnas, vigas y muros: si ves grietas grandes o inclinación, sal y repórtalo. Si vuelve a temblar: agáchate, cúbrete y sujétate.\n\nQué no hacer: no enciendas fósforos, velas ni interruptores si huele a gas. No toques cables caídos ni postes inclinados. No regreses a una edificación dañada hasta que personal técnico la revise. No uses el ascensor. No camines descalzo. No vayas a mirar las zonas afectadas. No reenvíes cadenas ni rumores.", true, 30),
  contenido("ct15", "despues-sismo", "Si quedas atrapado", "Cúbrete del polvo, usa el pito y no grites sin parar.",
    "Cúbrete nariz y boca con la ropa.\n\nNo grites sin parar: tragas polvo. Golpea un tubo o una pared, o usa el pito, para que te ubiquen.\n\nSi puedes, envía un mensaje de texto.\n\nNo intentes sacar a nadie de los escombros: llama al 123.", true, 29),
  contenido("ct16", "despues-sismo", "¿Tu vivienda quedó con daños?", "Cómo reportarla y por qué esperar la evaluación técnica.",
    "Repórtalo a la Secretaría de Gestión del Riesgo y espera la evaluación técnica antes de volver a habitarla.\n\nUna estructura dañada puede caerse con una réplica menor. Si hay peligro, llama al 123.\n\nCon tu cuenta en el portal puedes reportar grietas, muros en peligro, postes caídos o fugas en tu barrio.", false, 27),
  contenido("ct07", "cuidado-emocional", "Cuida también tu mente", "Miedo, insomnio y sobresaltos son reacciones normales.",
    "Miedo, insomnio y sobresaltos son reacciones normales después de un sismo.\n\nHabla de lo que sientes y acompaña a los niños y a las personas mayores. Mantén rutinas sencillas.\n\nSi el malestar no mejora, busca ayuda profesional.", true, 21),
  contenido("ct06", "primeros-auxilios", "Primeros auxilios básicos", "Qué hacer mientras llega la ayuda especializada.",
    "Antes de ayudar, verifica que el lugar sea seguro.\n\nLlama a la línea 123 y sigue las indicaciones del operador.\n\nEsta es una orientación general y no reemplaza un curso certificado de primeros auxilios.", false, 28),
  contenido("ct10", "lineas-emergencia", "Líneas de emergencia", "Los números que siempre debes tener a la mano.",
    "123 Emergencias · 119 Bomberos · 132 Cruz Roja · 144 Defensa Civil · 112 Policía Nacional.\n\nGuárdalos en tu celular y en un lugar visible de la casa.", true, 6),
  // Mitos
  contenido("ct17", "mitos", "Mitos y verdades sobre los sismos", "Predicción, «clima de temblor», triángulo de la vida, marco de la puerta y más.",
    "Mito: «Los sismos se pueden predecir». Verdad: nadie puede anunciar la fecha, la hora, el lugar ni la magnitud de un sismo. Un mensaje que lo anuncie es falso. (SGC)\n\nMito: «Cuando hace mucho calor es porque va a temblar». Verdad: no existe el «clima de temblor». En Colombia tiembla todos los días: con sol, con lluvia, de día y de noche. (SGC)\n\nMito: «Los temblores pequeños evitan uno grande». Verdad: liberan apenas una parte de la energía acumulada y no impiden uno mayor. (SGC)\n\nMito: «Los animales avisan antes de un terremoto». Verdad: no hay evidencia científica consistente. (USGS)\n\nMito: «El triángulo de la vida es el lugar más seguro». Verdad: la UNGRD no lo recomienda para nuestras construcciones. Lo indicado es agacharse, cubrirse y sujetarse. (UNGRD)\n\nMito: «Hay que pararse bajo el marco de la puerta». Verdad: el marco no protege de lo que cae. Es mejor una mesa firme o un muro interior. (USGS)\n\nMito: «Apenas empiece a temblar hay que salir corriendo». Verdad: correr provoca caídas y te expone a vidrios y fachadas. Primero protégete; evacúa cuando el movimiento termine. (UNGRD)\n\nMito: «Si ya pasó el fuerte, lo que sigue no es peligroso». Verdad: las réplicas pueden derribar estructuras debilitadas. (SGC)", true, 10),
  contenido("ct18", "mitos", "Cómo reconocer un rumor", "Antes de reenviar una cadena, verifícala en los canales oficiales.",
    "Si un mensaje anuncia la fecha o la hora de un sismo, es falso.\n\nEl RUFE y las ayudas no se tramitan por enlaces ni códigos QR.\n\nAntes de reenviar una cadena, verifícala en los canales oficiales: Servicio Geológico Colombiano (sgc.gov.co), UNGRD (gestiondelriesgo.gov.co) y Alcaldía de Cali (cali.gov.co).", false, 9),
];

/* ---------- Comunicados (5) ---------- */

export const comunicadosSeed: Comunicado[] = [
  { id: "cm01", titulo: "Revisa tu maleta de emergencia este fin de semana", mensaje: "Te invitamos a revisar los elementos de tu maleta y cambiar el agua y los alimentos próximos a vencer. Usa la lista de verificación del portal.", categoria: "prevencion", fechaPublicacion: dateOnly(daysAgo(2)), audiencia: "todos", estado: "publicado" },
  { id: "cm02", titulo: "Talleres de preparación en el centro histórico", mensaje: "Durante diciembre se realizarán talleres de preparación familiar en salones comunales de la Comuna 3. Consulta las fechas con tu junta de acción comunal.", categoria: "comuna", fechaPublicacion: dateOnly(daysAgo(4)), audiencia: "c3", estado: "publicado" },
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
  entidadResponsable: "Alcaldía de Santiago de Cali · Secretaría de Gestión del Riesgo",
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
