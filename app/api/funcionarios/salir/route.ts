import { NextResponse } from "next/server";
import { COOKIE_FUNCIONARIO } from "@/lib/auth/token";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_FUNCIONARIO, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
