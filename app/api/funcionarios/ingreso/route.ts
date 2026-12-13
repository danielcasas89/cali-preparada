import { NextResponse } from "next/server";
import { cuentasFuncionarios, verificarContrasena } from "@/lib/auth/funcionarios";
import { COOKIE_FUNCIONARIO, DURACION_SESION_S, firmarSesion, secretoSesion } from "@/lib/auth/token";

export const runtime = "nodejs";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: Request) {
  const secreto = secretoSesion();
  const cuentas = cuentasFuncionarios();
  if (!secreto || cuentas.length === 0) {
    return NextResponse.json({ error: "El acceso de funcionarios no está configurado. Contacte al administrador de la plataforma." }, { status: 503 });
  }

  let email = "", contrasena = "";
  try {
    const body = await req.json();
    email = String(body.email ?? "").trim().toLowerCase();
    contrasena = String(body.contrasena ?? "");
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const cuenta = cuentas.find((c) => c.email === email);
  if (!cuenta || !contrasena || !verificarContrasena(contrasena, cuenta.hash)) {
    await espera(600); // frena los intentos repetidos
    return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
  }

  const token = await firmarSesion({ email: cuenta.email, nombre: cuenta.nombre, cargo: cuenta.cargo, rol: cuenta.rol }, secreto);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_FUNCIONARIO, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DURACION_SESION_S });
  return res;
}
