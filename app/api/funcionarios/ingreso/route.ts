import { NextResponse } from "next/server";
import { validarFuncionario } from "@/lib/auth/funcionarios";
import { COOKIE_FUNCIONARIO, DURACION_SESION_S, firmarSesion, secretoSesion } from "@/lib/auth/token";

export const runtime = "nodejs";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: Request) {
  const secreto = secretoSesion();
  if (!secreto) {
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
  if (!email || !contrasena) return NextResponse.json({ error: "Ingrese su correo y su contraseña." }, { status: 400 });

  let cuenta;
  try {
    cuenta = await validarFuncionario(email, contrasena);
  } catch (e) {
    console.error("Error al validar funcionario", e);
    return NextResponse.json({ error: "No fue posible ingresar. Intente de nuevo." }, { status: 500 });
  }
  if (cuenta === "sin-bd") {
    return NextResponse.json({ error: "El acceso de funcionarios no está configurado. Contacte al administrador de la plataforma." }, { status: 503 });
  }
  if (!cuenta) {
    await espera(600); // frena los intentos repetidos
    return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
  }

  const token = await firmarSesion({ email: cuenta.email, nombre: cuenta.nombre, cargo: cuenta.cargo, rol: cuenta.rol }, secreto);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_FUNCIONARIO, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DURACION_SESION_S });
  return res;
}
