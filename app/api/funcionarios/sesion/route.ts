import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_FUNCIONARIO, secretoSesion, verificarSesion } from "@/lib/auth/token";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = (await cookies()).get(COOKIE_FUNCIONARIO)?.value;
  const sesion = await verificarSesion(token, secretoSesion());
  if (!sesion) return NextResponse.json({ error: "Sin sesión" }, { status: 401 });
  const { email, nombre, cargo, rol } = sesion;
  return NextResponse.json({ email, nombre, cargo, rol });
}
