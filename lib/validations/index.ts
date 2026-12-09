import { z } from "zod";

const requerido = (campo: string) => `Ingrese ${campo}`;
const telefono = z
  .string()
  .trim()
  .regex(/^[0-9 +()-]{7,20}$/, "Ingrese un teléfono válido (solo números)");

export const registroSchema = z.object({
  nombres: z.string().trim().min(2, requerido("sus nombres")),
  apellidos: z.string().trim().min(2, requerido("sus apellidos")),
  tipoDocumento: z.enum(["CC", "TI", "CE", "PPT", "PA"]),
  numeroDocumento: z.string().trim().regex(/^[0-9A-Za-z]{5,15}$/, "Use entre 5 y 15 caracteres, sin puntos"),
  telefono,
  email: z.string().trim().email("Ingrese un correo electrónico válido"),
  comunaId: z.string().min(1, "Seleccione la comuna"),
  barrioId: z.string().min(1, "Seleccione el barrio"),
  direccion: z.string().trim().min(5, requerido("la dirección")),
  autorizaDatos: z.literal(true, { errorMap: () => ({ message: "Debe autorizar el tratamiento de datos para continuar" }) }),
  aceptaTerminos: z.literal(true, { errorMap: () => ({ message: "Debe aceptar los términos y condiciones" }) }),
});
export type RegistroInput = z.infer<typeof registroSchema>;

export const ingresoSchema = z.object({
  tipoDocumento: z.enum(["CC", "TI", "CE", "PPT", "PA"]),
  numeroDocumento: z.string().trim().min(5, "Ingrese su número de documento"),
});
export type IngresoInput = z.infer<typeof ingresoSchema>;

const contacto = z.object({
  nombre: z.string().trim(),
  telefono: z.string().trim().refine((v) => v === "" || /^[0-9 +()-]{7,20}$/.test(v), "Teléfono no válido"),
  parentesco: z.string().trim(),
});

export const planSchema = z.object({
  direccion: z.string().trim(),
  integrantes: z.coerce.number().int().min(0).max(30),
  apoyoEspecial: z.string().trim(),
  contactoPrincipal: contacto,
  contactoAlterno: contacto,
  puntoEncuentroBarrio: z.string().trim(),
  puntoEncuentroExterno: z.string().trim(),
  rutaEvacuacion: z.string().trim(),
  informacionAdicional: z.string().trim(),
});
export type PlanInput = z.infer<typeof planSchema>;

export const reporteSchema = z.object({
  tipoRiesgoId: z.string().min(1, "Seleccione el tipo de riesgo"),
  descripcion: z.string().trim().min(15, "Describa la situación con al menos 15 caracteres").max(800),
  comunaId: z.string().min(1, "Seleccione la comuna"),
  barrioId: z.string().min(1, "Seleccione el barrio"),
  direccion: z.string().trim().min(5, "Indique la dirección o un punto de referencia"),
  fecha: z.string().min(1, "Indique la fecha"),
  foto: z.string().optional(),
});
export type ReporteInput = z.infer<typeof reporteSchema>;

const entero = z.coerce.number({ invalid_type_error: "Debe ser un número" }).int("Debe ser un número entero").min(0, "No puede ser negativo");

export const hogarSchema = z
  .object({
    jefeHogar: z.string().trim().min(3, "Ingrese el nombre de la persona encuestada"),
    documento: z.string().trim().regex(/^[0-9A-Za-z]{5,15}$/, "Use entre 5 y 15 caracteres, sin puntos"),
    telefono: telefono.or(z.literal("")),
    comunaId: z.string().min(1, "Seleccione la comuna"),
    barrioId: z.string().min(1, "Seleccione el barrio"),
    direccion: z.string().trim().min(5, "Ingrese la dirección"),
    tipoViviendaId: z.string().min(1, "Seleccione el tipo de vivienda"),
    integrantes: entero.min(1, "Debe haber al menos un integrante").max(30),
    ninos: entero,
    mayores: entero,
    discapacidad: entero,
    gestantes: entero,
    cuidadoPermanente: entero,
    danos: z.enum(["ninguno", "leve", "moderado", "grave"]),
    conceptoTecnico: z.boolean(),
    evacuacion: z.boolean(),
    residenciaActual: z.enum(["misma_vivienda", "familiares", "albergue", "arriendo", "otro"]),
    inscripcionRegistro: z.enum(["si", "no", "en_tramite", "no_sabe"]),
    tienePlan: z.boolean(),
    tienePuntoEncuentro: z.boolean(),
    tieneMaleta: z.boolean(),
    conoceRutas: z.boolean(),
    conoceLineas: z.boolean(),
    conductaDurante: z.string().trim(),
    conductaFutura: z.string().trim(),
    mediosInformacion: z.array(z.string()),
    telefonoInteligente: z.boolean(),
    accesoInternet: z.boolean(),
    apoyoPsicosocial: z.boolean(),
    ayudasTecnicas: z.boolean(),
    orientacionVivienda: z.boolean(),
    consentimiento: z.boolean(),
    autorizaDatos: z.boolean(),
    estado: z.enum(["borrador", "completa", "verificada"]),
    encuestador: z.string().trim().min(3, "Ingrese el nombre del encuestador"),
    fechaEncuesta: z.string().min(1, "Indique la fecha de la encuesta"),
  })
  .superRefine((v, ctx) => {
    const sub = v.ninos + v.mayores;
    if (sub > v.integrantes)
      ctx.addIssue({ code: "custom", path: ["ninos"], message: "Niños y personas mayores superan el total de integrantes" });
    for (const k of ["discapacidad", "gestantes", "cuidadoPermanente"] as const) {
      if (v[k] > v.integrantes) ctx.addIssue({ code: "custom", path: [k], message: "No puede superar el total de integrantes" });
    }
    if (v.estado !== "borrador" && (!v.consentimiento || !v.autorizaDatos))
      ctx.addIssue({ code: "custom", path: ["consentimiento"], message: "Para marcar la encuesta como completa se requiere consentimiento y autorización de datos" });
  });
export type HogarInput = z.infer<typeof hogarSchema>;

export const actividadSchema = z.object({
  tipoId: z.enum(["taller", "mio", "bulevar", "centro_comercial"]),
  nombre: z.string().trim().min(4, "Ingrese un nombre para la actividad"),
  fecha: z.string().min(1, "Indique la fecha"),
  comunaId: z.string().min(1, "Seleccione la comuna"),
  ubicacion: z.string().trim().min(3, "Indique el barrio o la ubicación"),
  responsable: z.string().trim().min(3, "Indique el responsable"),
  participantes: entero.max(100000, "Valor demasiado alto"),
  observaciones: z.string().trim(),
  evidencia: z.string().optional(),
  estado: z.enum(["programada", "realizada", "cancelada"]),
});
export type ActividadInput = z.infer<typeof actividadSchema>;

export const entregaKitSchema = z
  .object({
    estado: z.enum(["disponible", "asignado", "entregado"]),
    hogarId: z.string(),
    responsable: z.string().trim(),
    fechaEntrega: z.string(),
    observaciones: z.string().trim(),
  })
  .superRefine((v, ctx) => {
    if (v.estado !== "disponible" && !v.hogarId) ctx.addIssue({ code: "custom", path: ["hogarId"], message: "Seleccione el hogar beneficiario" });
    if (v.estado !== "disponible" && v.responsable.length < 3) ctx.addIssue({ code: "custom", path: ["responsable"], message: "Indique el responsable" });
    if (v.estado === "entregado" && !v.fechaEntrega) ctx.addIssue({ code: "custom", path: ["fechaEntrega"], message: "Indique la fecha de entrega" });
  });
export type EntregaKitInput = z.infer<typeof entregaKitSchema>;

export const contenidoSchema = z.object({
  titulo: z.string().trim().min(5, "Ingrese un título de al menos 5 caracteres"),
  descripcion: z.string().trim().min(10, "Ingrese una descripción breve").max(220),
  cuerpo: z.string().trim().min(20, "El contenido debe tener al menos 20 caracteres"),
  categoriaId: z.string().min(1, "Seleccione la categoría"),
  imagen: z.string().optional(),
  enlace: z.string().trim().url("Ingrese un enlace válido (https://…)").or(z.literal("")),
  descargable: z.boolean(),
  publicado: z.boolean(),
});
export type ContenidoInput = z.infer<typeof contenidoSchema>;

export const comunicadoSchema = z.object({
  titulo: z.string().trim().min(5, "Ingrese un título de al menos 5 caracteres"),
  mensaje: z.string().trim().min(15, "El mensaje debe tener al menos 15 caracteres").max(1000),
  categoria: z.enum(["prevencion", "institucional", "campana", "comuna"]),
  fechaPublicacion: z.string().min(1, "Indique la fecha de publicación"),
  audiencia: z.string().min(1, "Seleccione la audiencia"),
  estado: z.enum(["borrador", "publicado"]),
});
export type ComunicadoInput = z.infer<typeof comunicadoSchema>;
