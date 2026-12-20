import { NextResponse } from "next/server";
import { registroSchema } from "@/lib/validations";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { cifrarContrasena, numeroSorteo } from "@/lib/auth/ciudadanos";
import { cookieCiudadano, firmarSesionCiudadano, secretoSesion } from "@/lib/auth/token";
import { barriosSeed, comunasSeed } from "@/lib/data/catalogos";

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

  // Se guardan los nombres tal como se muestran (p. ej. "Comuna 11", "La Independencia")
  const comuna = comunasSeed.find((c) => c.id === d.comunaId);
  const barrio = barriosSeed.find((b) => b.id === d.barrioId && b.comunaId === d.comunaId);
  if (!comuna || !barrio) return NextResponse.json({ error: "Selecciona una comuna y un barrio válidos." }, { status: 400 });

  const { data, error } = await db
    .from("ciudadanos")
    .insert({
      tipo_documento: d.tipoDocumento,
      numero_documento: d.numeroDocumento,
      nombres: d.nombres,
      apellidos: d.apellidos,
      telefono: d.telefono,
      email: d.email.toLowerCase(),
      comuna: comuna.nombre,
      barrio: barrio.nombre,
      direccion: d.direccion,
      autoriza_datos: d.autorizaDatos,
      acepta_terminos: d.aceptaTerminos,
      version_politica: VERSION_POLITICA,
      clave_hash: await cifrarContrasena(d.contrasena),
    })
    .select("id, fecha_registro")
    .single();

  if (error) {
    if (error.code === "23505") {
      const porCorreo = error.message.includes("email");
      return NextResponse.json({ error: porCorreo ? "Ya existe una cuenta con ese correo. Inicia sesión." : "Ya existe una cuenta con ese documento. Inicia sesión." }, { status: 409 });
    }
    console.error("Registro de ciudadano:", error.message);
    return NextResponse.json({ error: "No pudimos guardar el registro. Intenta de nuevo." }, { status: 500 });
  }

  const res = NextResponse.json({ id: data.id, fechaRegistro: data.fecha_registro, numeroSorteo: await numeroSorteo(data.id) }, { status: 201 });
  // Queda con la sesión iniciada
  const secreto = secretoSesion();
  if (secreto) res.cookies.set(cookieCiudadano(await firmarSesionCiudadano(data.id, secreto)));
  return res;
}
