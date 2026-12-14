import { contextoFuncionario as contexto } from "@/lib/auth/contexto-funcionario";

export const COLUMNAS_PANEL =
  "*, reportes_historial(id, fecha, autor, estado_anterior, estado_nuevo, nota), reportes_observaciones(id, fecha, autor, texto), ciudadanos(nombres, apellidos, telefono, email)";

export const contextoFuncionario = (gestionar: boolean) => contexto("reportes", gestionar);
