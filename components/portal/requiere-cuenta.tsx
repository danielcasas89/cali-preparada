import Link from "next/link";
import { Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";

/** Se muestra en lugar de las secciones que necesitan cuenta ciudadana */
export function RequiereCuenta({ que }: { que: string }) {
  return (
    <Card className="mx-auto max-w-lg rounded-3xl p-8 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand"><Lock className="size-7" /></span>
      <h1 className="mt-4 text-xl font-extrabold">Necesita una cuenta para {que}</h1>
      <p className="mt-2 text-sm text-ink-muted">Registrarse toma unos 3 minutos. Así el equipo del programa puede contactarle y usted puede seguir el estado de sus reportes.</p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link href="/portal-ciudadano/registro" className={buttonVariants({ variant: "secondary", size: "lg" })}>Crear mi cuenta</Link>
        <Link href="/portal-ciudadano/ingresar" className={buttonVariants({ variant: "outline", size: "lg" })}>Ya tengo cuenta</Link>
      </div>
      <p className="mt-6 text-xs text-ink-faint">Si hay peligro inmediato, no espere: llame al <a href="tel:123" className="font-bold text-peligro underline">123</a>.</p>
    </Card>
  );
}
