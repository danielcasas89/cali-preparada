"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Notice } from "@/components/ui/primitives";
import { RegistroForm } from "@/components/portal/registro-form";
import { AVISO_RUFE } from "@/lib/data/constants";

export default function RegistroPage() {
  const router = useRouter();
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-extrabold">Crear mi cuenta</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Con tu cuenta puedes reportar una emergencia, responder la encuesta del programa y seguir el estado de tus reportes. ¿Ya tienes cuenta?{" "}
        <Link href="/portal-ciudadano/ingresar" className="font-semibold text-brand underline">Ingresa aquí</Link>.
      </p>
      <Notice tono="alerta" className="my-5">{AVISO_RUFE}</Notice>
      <RegistroForm onRegistrado={() => router.push("/portal-ciudadano")} />
    </div>
  );
}
