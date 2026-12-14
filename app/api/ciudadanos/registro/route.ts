import { NextResponse } from "next/server";
import { registroSchema } from "@/lib/validations";
import { supabaseServidor } from "@/lib/supabase/servidor";

export const runtime = "nodejs";

/** Versión de la política de tratamiento de datos que acepta el ciudadano al registrarse */
const VERSION_POLITICA = "1.0";

export async function POST(req: Request) {
  const db = supabaseServidor();
  if (!db) return NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 });

  const datos = registroSchema.safeParse(await req.json().catch(() => null));
  if (!datos.success) {
    return NextResponse.json({ error: datos.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }
  const d = datos.data;

  const { data, error } = await db
    .from("ciudadanos")
    .insert({
      tipo_documento: d.tipoDocumento,
      numero_documento: d.numeroDocumento,
      nombres: d.nombres,
      apellidos: d.apellidos,
      telefono: d.telefono,
      email: d.email.toLowerCase(),
      comuna_id: d.comunaId,
      barrio_id: d.barrioId,
      direccion: d.direccion,
      autoriza_datos: d.autorizaDatos,
      acepta_terminos: d.aceptaTerminos,
      version_politica: VERSION_POLITICA,
    })
    .select("id, fecha_registro")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "Ya existe una cuenta con ese documento." }, { status: 409 });
    }
    console.error("Registro de ciudadano:", error.message);
    return NextResponse.json({ error: "No fue posible guardar el registro. Intente de nuevo." }, { status: 500 });
  }

  return NextResponse.json({ id: data.id, fechaRegistro: data.fecha_registro }, { status: 201 });
}
