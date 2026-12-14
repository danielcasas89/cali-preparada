"use client";

import Link from "next/link";
import { BellRing, ClipboardList } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { useSesion } from "@/lib/hooks/use-data";

export default function EncuestaPage() {
  const { ciudadano } = useSesion();
  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Encuesta del programa</h1>
        <p className="mt-1 text-sm text-ink-muted">Tus respuestas ayudan a planear talleres, entregas de kits y visitas en tu comuna.</p>
      </div>
      <Card className="rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-oro-soft text-alerta"><ClipboardList className="size-7" /></span>
          <div>
            <span className="inline-flex rounded-full bg-oro-soft px-2.5 py-1 text-xs font-bold text-alerta">En preparación</span>
            <h2 className="mt-2 text-xl font-extrabold">La encuesta todavía no está disponible</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
              El equipo del programa está definiendo las preguntas. Cuando esté lista aparecerá en esta sección
              {ciudadano ? ` y te avisaremos al correo ${ciudadano.email}` : ""}. Responderla te tomará pocos minutos.
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-brand"><BellRing className="size-4" /> No tiene que hacer nada por ahora.</p>
          </div>
        </div>
      </Card>
      <Link href="/portal-ciudadano" className={buttonVariants({ variant: "outline" })}>Volver al inicio</Link>
    </div>
  );
}
