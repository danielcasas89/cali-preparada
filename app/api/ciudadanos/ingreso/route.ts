import { NextResponse } from "next/server";
import { ingresoSchema } from "@/lib/validations";
import { numeroSorteo, validarCiudadano } from "@/lib/auth/ciudadanos";
import { cookieCiudadano, firmarSesionCiudadano, secretoSesion } from "@/lib/auth/token";

export const runtime = "nodejs";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: Request) {
  const datos = ingresoSchema.safeParse(await req.json().catch(() => null));
  if (!datos.success) return NextResponse.json({ error: "Escribe tu correo y tu contraseña." }, { status: 400 });

  let ciudadano;
  try {
    ciudadano = await validarCiudadano(datos.data.email.toLowerCase(), datos.data.contrasena);
  } catch (e) {
    console.error("Ingreso de ciudadano:", e);
    return NextResponse.json({ error: "No pudimos iniciar sesión. Intenta de nuevo." }, { status: 500 });
  }
  if (ciudadano === "sin-bd") return NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 });
  if (!ciudadano) {
    await espera(600); // frena los intentos repetidos
    return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
  }
  const secreto = secretoSesion();
  if (!secreto) return NextResponse.json({ error: "El inicio de sesión no está configurado." }, { status: 503 });
  if (!ciudadano.numeroSorteo) ciudadano.numeroSorteo = (await numeroSorteo(ciudadano.id)) ?? undefined;
  const res = NextResponse.json({ ciudadano });
  res.cookies.set(cookieCiudadano(await firmarSesionCiudadano(ciudadano.id, secreto)));
  return res;
}
