import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_FUNCIONARIO, secretoSesion, verificarSesion } from "@/lib/auth/token";

/** El panel administrativo solo abre con una sesión de funcionario válida */
export async function middleware(req: NextRequest) {
  const sesion = await verificarSesion(req.cookies.get(COOKIE_FUNCIONARIO)?.value, secretoSesion());
  if (sesion) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/ingreso-funcionarios";
  url.search = `?volver=${encodeURIComponent(req.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
