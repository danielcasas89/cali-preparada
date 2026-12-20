import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_CIUDADANO, secretoSesion, verificarSesionCiudadano } from "@/lib/auth/token";
import { buscarCiudadano, numeroSorteo } from "@/lib/auth/ciudadanos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Ciudadano de la sesión actual (cookie firmada) */
export async function GET() {
  const secreto = secretoSesion();
  if (!secreto) return NextResponse.json({ error: "Sin configurar" }, { status: 503 });
  const sesion = await verificarSesionCiudadano((await cookies()).get(COOKIE_CIUDADANO)?.value, secreto);
  if (!sesion) return NextResponse.json({ error: "Sin sesión" }, { status: 401 });
  try {
    const ciudadano = await buscarCiudadano(sesion.id);
    if (ciudadano === "sin-bd") return NextResponse.json({ error: "Sin configurar" }, { status: 503 });
    if (!ciudadano) return NextResponse.json({ error: "Sin sesión" }, { status: 401 });
    if (!ciudadano.numeroSorteo) ciudadano.numeroSorteo = (await numeroSorteo(ciudadano.id)) ?? undefined;
    return NextResponse.json({ ciudadano });
  } catch (e) {
    console.error("Sesión de ciudadano:", e);
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}
