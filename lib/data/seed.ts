/**
 * Datos iniciales de la plataforma: guías educativas, catálogos, roles y configuración.
 * Los registros operativos (reportes, hogares, actividades, kits, comunicados) empiezan en cero
 * y se crean desde el portal o el panel.
 */
import type { ConfiguracionGeneral, Contenido } from "@/types";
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

/** Fecha de referencia para la publicación de las guías */
const REF = new Date("2026-12-04T12:00:00-05:00");

/* ---------- Contenidos (basados en la cartilla y el folleto de la campaña) ---------- */

const contenido = (id: string, categoriaId: string, titulo: string, descripcion: string, cuerpo: string, descargable = true, dias = 30): Contenido => ({
  id,
  titulo,
  descripcion,
  cuerpo,
  categoriaId,
  descargable,
  publicado: true,
  fecha: new Date(REF.getTime() - dias * 86400000).toISOString().slice(0, 10),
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
  ciudadanos: [],
  planes: [],
  checklists: [],
  reportes: [],
  hogares: [],
  actividades: [],
  kits: [],
  contenidos: contenidosSeed,
  comunicados: [],
  usuarios: [],
  roles: rolesSeed,
  auditoria: [],
  comunas: comunasSeed,
  barrios: barriosSeed,
  tiposRiesgo: tiposRiesgoSeed,
  tiposVivienda: tiposViviendaSeed,
  categoriasContenido: categoriasContenidoSeed,
  estadosReporte: estadosReporteSeed,
  tiposActividad: tiposActividadSeed,
};
