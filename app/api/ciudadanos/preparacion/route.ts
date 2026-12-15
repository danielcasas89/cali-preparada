import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { planSchema } from "@/lib/validations";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { COOKIE_CIUDADANO, secretoSesion, verificarSesionCiudadano } from "@/lib/auth/token";
import { KIT_ITEMS } from "@/lib/data/constants";
import type { KitChecklist, PlanFamiliar } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const kitSchema = z.object({
  items: z.record(z.enum(KIT_ITEMS.map((k) => k.id) as [string, ...string[]]), z.boolean()),
  revisado: z.boolean().optional(),
});

async function contexto() {
  const db = supabaseServidor();
  const secreto = secretoSesion();
  if (!db || !secreto) return { error: NextResponse.json({ error: "La base de datos no está configurada." }, { status: 503 }) };
  const sesion = await verificarSesionCiudadano((await cookies()).get(COOKIE_CIUDADANO)?.value, secreto);
  if (!sesion) return { error: NextResponse.json({ error: "Tu sesión terminó. Ingresa de nuevo." }, { status: 401 }) };
  return { db, id: sesion.id };
}

const aPlan = (id: string, r?: Record<string, any> | null): PlanFamiliar | null => (r ? { ...r.datos, id, actualizado: r.actualizado } : null);
const aKit = (id: string, r?: Record<string, any> | null): KitChecklist | null => (r ? { id, items: r.items, ultimaRevision: r.ultima_revision } : null);

/** Plan familiar y kit del ciudadano de la sesión */
export async function GET() {
  const c = await contexto();
  if ("error" in c) return c.error;
  const [plan, kit] = await Promise.all([
    c.db.from("planes_familiares").select("datos, actualizado").eq("ciudadano_id", c.id).maybeSingle(),
    c.db.from("kits_ciudadanos").select("items, ultima_revision").eq("ciudadano_id", c.id).maybeSingle(),
  ]);
  if (plan.error || kit.error) {
    console.error("Preparación:", plan.error?.message ?? kit.error?.message);
    return NextResponse.json({ error: "No pudimos cargar tu información." }, { status: 500 });
  }
  return NextResponse.json({ plan: aPlan(c.id, plan.data), kit: aKit(c.id, kit.data) });
}

/** Guarda el plan ({ plan }) o el kit ({ kit: { items, revisado } }) */
export async function PUT(req: Request) {
  const c = await contexto();
  if ("error" in c) return c.error;
  const body = await req.json().catch(() => null);
  const ahora = new Date().toISOString();

  if (body?.plan) {
    const d = planSchema.safeParse(body.plan);
    if (!d.success) return NextResponse.json({ error: "Revisa los datos del plan." }, { status: 400 });
    const { data, error } = await c.db
      .from("planes_familiares")
      .upsert({ ciudadano_id: c.id, datos: d.data, actualizado: ahora })
      .select("datos, actualizado")
      .single();
    if (error) return falla(error.message);
    return NextResponse.json({ plan: aPlan(c.id, data) });
  }

  const d = kitSchema.safeParse(body?.kit);
  if (!d.success) return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  const fila: Record<string, unknown> = { ciudadano_id: c.id, items: d.data.items, actualizado: ahora };
  if (d.data.revisado) fila.ultima_revision = ahora;
  const { data, error } = await c.db.from("kits_ciudadanos").upsert(fila).select("items, ultima_revision").single();
  if (error) return falla(error.message);
  return NextResponse.json({ kit: aKit(c.id, data) });
}

function falla(mensaje: string) {
  console.error("Guardar preparación:", mensaje);
  return NextResponse.json({ error: "No pudimos guardar. Intenta de nuevo." }, { status: 500 });
}
