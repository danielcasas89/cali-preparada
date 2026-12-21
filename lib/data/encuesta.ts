/** Encuesta de caracterización de hogares para el portal ciudadano */

export type TipoPregunta = "una" | "varias" | "numeros" | "texto";

export interface Pregunta {
  id: string;
  texto: string;
  tipo: TipoPregunta;
  opciones?: string[];
  /** Para tipo "numeros": id y etiqueta de cada casilla */
  campos?: { id: string; texto: string }[];
  /** Solo se muestra si autorizó datos sensibles */
  sensible?: boolean;
  /** Solo se muestra si la pregunta `id` tiene alguno de estos valores */
  si?: { id: string; valores: string[] };
  /** Máximo de opciones en preguntas de varias */
  max?: number;
  /** Opción que excluye las demás (Ninguna, No hay…) */
  exclusiva?: string;
  nota?: string;
  encabezado?: string;
}

export interface PasoEncuesta {
  titulo: string;
  ayuda: string;
  preguntas: Pregunta[];
}

const FRECUENCIA = ["Nunca", "Varios días", "Más de la mitad de los días", "Casi todos los días"];
const SI_EVALUARON = ["Sí, y nos dieron el resultado", "Sí, pero no conocemos el resultado"];

export const PASOS_ENCUESTA: PasoEncuesta[] = [
  {
    titulo: "Tu hogar",
    ayuda: "Quiénes viven hoy contigo.",
    preguntas: [
      { id: "jefe_hogar", texto: "¿Eres el jefe o la jefa de tu hogar?", tipo: "una", opciones: ["Sí", "No"] },
      {
        id: "personas", texto: "¿Cuántas personas viven hoy en tu hogar?", tipo: "numeros",
        campos: [
          { id: "total", texto: "En total" }, { id: "menores_5", texto: "Menores de 5 años" }, { id: "de_5_a_17", texto: "De 5 a 17 años" },
          { id: "mayores_60", texto: "De 60 años o más" }, { id: "discapacidad", texto: "Con discapacidad" }, { id: "gestantes", texto: "Gestantes" },
          { id: "cuidado_permanente", texto: "Necesitan cuidado permanente" },
        ],
      },
      { id: "edad", texto: "Sobre ti", tipo: "numeros", campos: [{ id: "anios", texto: "Tu edad" }] },
      { id: "sexo", texto: "Sexo", tipo: "una", opciones: ["Hombre", "Mujer", "Intersexual"] },
      { id: "genero", texto: "¿Con qué género te identificas?", tipo: "una", opciones: ["Masculino", "Femenino", "Transgénero", "Neutro", "Prefiero no decirlo"], sensible: true, encabezado: "Datos sensibles (opcionales)" },
      { id: "tipo_discapacidad", texto: "Si en tu hogar hay personas con discapacidad, ¿de qué tipo?", tipo: "varias", opciones: ["Física", "Visual", "Auditiva", "Intelectual", "Psicosocial", "Sordoceguera", "Múltiple", "No hay"], exclusiva: "No hay", sensible: true },
      { id: "grupos", texto: "¿En tu hogar hay personas que se reconocen como…?", tipo: "varias", opciones: ["Indígenas", "Rrom o gitanas", "Raizales", "Palenqueras", "Negras, afrocolombianas o afrodescendientes", "Víctimas del conflicto armado", "Migrantes", "Ninguna"], exclusiva: "Ninguna", sensible: true },
    ],
  },
  {
    titulo: "Tu vivienda",
    ayuda: "Dónde vivían el día del sismo y cómo están hoy.",
    preguntas: [
      { id: "direccion_sismo", texto: "Dirección donde vivía tu hogar el día del sismo", tipo: "texto", nota: "La tomamos de tu registro. Corrígela si en esa fecha vivías en otra dirección." },
      { id: "tipo_vivienda", texto: "Esa vivienda era", tipo: "una", opciones: ["Casa", "Apartamento", "Cuarto o inquilinato", "Otro"] },
      { id: "tenencia", texto: "Y era…", tipo: "una", opciones: ["Propia", "En arriendo", "Familiar o prestada", "Otra"] },
      { id: "estado_vivienda", texto: "¿Cómo quedó esa vivienda?", tipo: "una", opciones: ["Sin daños", "Daños leves, se puede habitar", "Daños graves, pero la habitamos", "No se puede habitar", "Destruida"] },
      { id: "vive_hoy", texto: "¿Dónde vive hoy tu hogar?", tipo: "una", opciones: ["En la misma vivienda", "En otra vivienda en arriendo", "Donde familiares o amigos", "En albergue o alojamiento temporal", "Otro"] },
      { id: "edificacion_hoy", texto: "Hoy, la edificación donde vivían está…", tipo: "una", opciones: ["Habitada", "Evacuada por orden de la Alcaldía", "Desocupada por otra razón", "Demolida o en demolición", "No sé"] },
      { id: "evaluacion", texto: "¿Un ingeniero o técnico evaluó la vivienda después del sismo?", tipo: "una", opciones: [...SI_EVALUARON, "No", "No sé"] },
      { id: "quien_evaluo", texto: "¿Quién hizo la evaluación?", tipo: "varias", opciones: ["Alcaldía de Cali", "Empresa o profesional particular", "Administración del conjunto o edificio", "Otra entidad"], si: { id: "evaluacion", valores: SI_EVALUARON } },
      { id: "sticker", texto: "¿De qué color es el sticker que dejó la Alcaldía?", tipo: "una", opciones: ["Verde", "Amarillo", "Rojo", "No tiene sticker", "No sé"], si: { id: "quien_evaluo", valores: ["Alcaldía de Cali"] } },
      { id: "salida", texto: "Por el sismo, ¿tu hogar tuvo que salir de la vivienda?", tipo: "una", opciones: ["No", "Sí, por unos días", "Sí, por más de un mes", "Sí, y no hemos regresado"] },
      { id: "servicios", texto: "¿Qué servicios no funcionan bien hoy donde vives?", tipo: "varias", opciones: ["Agua", "Energía", "Gas", "Alcantarillado", "Internet o celular", "Todos funcionan"], exclusiva: "Todos funcionan" },
      { id: "cuartos", texto: "Cuartos para dormir", tipo: "numeros", campos: [{ id: "total", texto: "¿Cuántos usan hoy?" }] },
    ],
  },
  {
    titulo: "Cómo está tu hogar",
    ayuda: "Ingresos, ayudas y cómo se sienten.",
    preguntas: [
      { id: "ingresos", texto: "Frente a antes del sismo, los ingresos de tu hogar hoy…", tipo: "una", opciones: ["Son iguales o mayores", "Bajaron un poco", "Bajaron a la mitad o más", "Se perdieron del todo"] },
      { id: "perdidas", texto: "Por el sismo, ¿alguien del hogar…?", tipo: "varias", opciones: ["Perdió el empleo", "Cerró o perdió su negocio", "Perdió herramientas, mercancía o equipos", "Ninguna"], exclusiva: "Ninguna" },
      { id: "deudas", texto: "¿Tuvieron que endeudarse por el sismo?", tipo: "varias", opciones: ["No", "Con banco o cooperativa", "Con familiares o amigos", "Con «gota a gota»", "Empeñamos o vendimos cosas"], exclusiva: "No" },
      { id: "comida", texto: "En los últimos 7 días, ¿alguien dejó de comer alguna comida por falta de dinero?", tipo: "una", opciones: ["Ningún día", "Uno o dos días", "Tres días o más"] },
      { id: "ayudas", texto: "Después del sismo, ¿qué ayudas han recibido?", tipo: "varias", opciones: ["Alimentos", "Kit de aseo o cocina", "Subsidio de arriendo", "Dinero", "Materiales", "Atención en salud o psicosocial", "Ninguna"], exclusiva: "Ninguna" },
      { id: "salud", texto: "Por el sismo, ¿alguna persona del hogar…?", tipo: "varias", opciones: ["Resultó herida", "Estuvo hospitalizada", "Quedó con una discapacidad", "Falleció", "Ninguna"], exclusiva: "Ninguna" },
      { id: "tratamientos", texto: "¿Alguien dejó de recibir controles, medicinas o tratamientos por el sismo?", tipo: "una", opciones: ["Sí", "No"] },
      { id: "estudio", texto: "Los niños, niñas y adolescentes del hogar…", tipo: "una", opciones: ["No hay", "Siguen estudiando igual", "Cambiaron de colegio o jornada", "Dejaron de estudiar"] },
      { id: "red_apoyo", texto: "Si tu hogar necesita ayuda urgente, ¿con quién cuenta?", tipo: "varias", opciones: ["Familiares", "Vecinos", "JAC u organización del barrio", "Iglesia", "Entidades del Distrito", "Nadie"], exclusiva: "Nadie" },
      { id: "nervios", texto: "En las últimas 2 semanas, ¿qué tan seguido te has sentido nervioso(a) o ansioso(a)?", tipo: "una", opciones: FRECUENCIA, sensible: true, encabezado: "Cómo te sientes (opcional)" },
      { id: "preocupacion", texto: "¿…sin poder dejar de preocuparte?", tipo: "una", opciones: FRECUENCIA, sensible: true },
      { id: "decaimiento", texto: "¿…decaído(a) o sin esperanzas?", tipo: "una", opciones: FRECUENCIA, sensible: true },
      { id: "poco_interes", texto: "¿…con poco interés en hacer las cosas?", tipo: "una", opciones: FRECUENCIA, sensible: true },
      { id: "reacciones", texto: "En las últimas 2 semanas, ¿has tenido alguna de estas reacciones?", tipo: "varias", opciones: ["Dificultad para dormir o pesadillas", "Sobresalto con ruidos o movimientos", "Recuerdos del sismo que vuelven sin querer", "Evito entrar a edificios o lugares cerrados", "Ninguna"], exclusiva: "Ninguna", sensible: true },
      { id: "ninos_reacciones", texto: "Desde el sismo, ¿los niños del hogar duermen mal, lloran más o evitan el colegio?", tipo: "una", opciones: ["No hay niños", "No", "Sí"], sensible: true },
      { id: "apoyo_psicosocial", texto: "¿Alguien del hogar ha recibido apoyo psicológico o psicosocial?", tipo: "una", opciones: ["Sí", "No, y lo necesitamos", "No, y no lo necesitamos"], sensible: true },
    ],
  },
  {
    titulo: "Preparación",
    ayuda: "Lo que hiciste y lo que harías si vuelve a temblar.",
    preguntas: [
      { id: "reaccion_sismo", texto: "¿Qué hiciste cuando empezó a temblar el 10 de agosto?", tipo: "una", opciones: ["Me protegí: agacharme, cubrirme y sujetarme", "Salí corriendo mientras temblaba", "Me quedé sin saber qué hacer", "Otra cosa"] },
      { id: "reaccion_hoy", texto: "¿Y qué harías si temblara hoy?", tipo: "una", opciones: ["Protegerme: agacharme, cubrirme y sujetarme", "Salir corriendo mientras tiembla", "No sabría qué hacer", "Otra cosa"] },
      { id: "preparacion_previa", texto: "Antes de hoy, ¿tu hogar tenía o conocía…?", tipo: "varias", opciones: ["Plan familiar de emergencias", "Punto de encuentro", "Maleta de emergencia", "Rutas de evacuación", "Líneas de emergencia", "Ninguno"], exclusiva: "Ninguno" },
      { id: "medios", texto: "En una emergencia, ¿por dónde se informa tu hogar?", tipo: "varias", opciones: ["Televisión", "Radio", "WhatsApp", "Redes sociales", "Vecinos o JAC", "Canales de la Alcaldía"] },
      { id: "celular", texto: "¿En tu hogar hay celular inteligente con internet?", tipo: "una", opciones: ["Sí, con internet siempre", "Sí, con internet a ratos", "No"] },
      { id: "necesidades", texto: "¿Qué necesita hoy con más urgencia tu hogar?", tipo: "varias", opciones: ["Vivienda o reparación", "Orientación sobre la vivienda", "Alimentos", "Trabajo o ingresos", "Salud", "Apoyo emocional", "Ayudas técnicas (silla, bastón, audífono)", "Educación de los hijos", "Otra"], max: 2, nota: "Elige máximo dos." },
    ],
  },
];

export const PREGUNTAS_ENCUESTA = PASOS_ENCUESTA.flatMap((p) => p.preguntas);

export type Respuesta = string | string[] | Record<string, number>;
export type Respuestas = Record<string, Respuesta>;

/** ¿La pregunta aplica con las respuestas y autorizaciones actuales? */
export function aplica(p: Pregunta, r: Respuestas, sensibles: boolean) {
  if (p.sensible && !sensibles) return false;
  if (!p.si) return true;
  const v = r[p.si.id];
  const valores = Array.isArray(v) ? v : typeof v === "string" ? [v] : [];
  return valores.some((x) => p.si!.valores.includes(x));
}

/** Deja solo respuestas válidas de preguntas que aplican */
export function limpiarRespuestas(entrada: unknown, sensibles: boolean): Respuestas {
  const r = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const limpio: Respuestas = {};
  for (const p of PREGUNTAS_ENCUESTA) {
    const v = r[p.id];
    if (v === undefined || v === null) continue;
    if (p.tipo === "una" && typeof v === "string" && p.opciones!.includes(v)) limpio[p.id] = v;
    else if (p.tipo === "varias" && Array.isArray(v)) {
      const lista = [...new Set(v.filter((x): x is string => typeof x === "string" && p.opciones!.includes(x)))].slice(0, p.max ?? 99);
      if (lista.length) limpio[p.id] = lista;
    } else if (p.tipo === "texto" && typeof v === "string" && v.trim()) limpio[p.id] = v.trim().slice(0, 200);
    else if (p.tipo === "numeros" && typeof v === "object" && !Array.isArray(v)) {
      const nums: Record<string, number> = {};
      for (const c of p.campos!) {
        const n = Number((v as Record<string, unknown>)[c.id]);
        if (Number.isInteger(n) && n >= 0 && n <= 120) nums[c.id] = n;
      }
      if (Object.keys(nums).length) limpio[p.id] = nums;
    }
  }
  // Quita lo que dejó de aplicar (p. ej. el sticker si cambió la respuesta anterior)
  for (const p of PREGUNTAS_ENCUESTA) if (!aplica(p, limpio, sensibles)) delete limpio[p.id];
  return limpio;
}

/** Columnas planas para el CSV */
export function respuestasPlanas(r: Respuestas) {
  const fila: Record<string, string | number> = {};
  for (const p of PREGUNTAS_ENCUESTA) {
    const v = r[p.id];
    if (p.tipo === "numeros") for (const c of p.campos!) fila[`${p.id}_${c.id}`] = (v as Record<string, number> | undefined)?.[c.id] ?? "";
    else fila[p.id] = Array.isArray(v) ? v.join(", ") : (v as string | undefined) ?? "";
  }
  return fila;
}
