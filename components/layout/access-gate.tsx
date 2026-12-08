"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import { cambiarSesion } from "@/lib/services/sistema";

/** Pantalla de acceso restringido (control de acceso simulado) */
export function AccessGate({ mensaje }: { mensaje: string }) {
  const router = useRouter();
  const { sesion } = useSesion();
  const { data: usuarios } = useCollection("usuarios");
  const { data: roles } = useCollection("roles");
  const candidato =
    usuarios.find((u) => u.id === sesion?.usuarioId && u.activo && u.rolId !== "admin_tecnico") ??
    usuarios.find((u) => u.activo && u.rolId === "admin_institucional");

  const continuar = async () => {
    if (!sesion || !candidato) return;
    await cambiarSesion({ ...sesion, tipo: "usuario", usuarioId: candidato.id });
    router.refresh();
  };

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Card className="max-w-md p-8 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
          <Lock className="size-5" />
        </div>
        <h1 className="mt-4 text-lg font-bold">Acceso restringido</h1>
        <p className="mt-2 text-sm text-ink-muted">{mensaje}</p>
        <div className="mt-6 flex flex-col gap-2">
          {candidato && (
            <Button onClick={continuar} className="h-auto min-h-10 whitespace-normal py-2.5 text-center leading-snug">
              Continuar como {candidato.nombre} ({roles.find((r) => r.id === candidato.rolId)?.nombre})
            </Button>
          )}
          <Link href="/portal-ciudadano" className={buttonVariants({ variant: "outline" })}>
            Ir al portal ciudadano
          </Link>
        </div>
        <p className="mt-4 text-xs text-ink-faint">Simulación de permisos. En una versión productiva se requiere autenticación real.</p>
      </Card>
    </div>
  );
}

export function ModuleGate({ children, permitido }: { children: React.ReactNode; permitido: boolean }) {
  if (permitido) return <>{children}</>;
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <Card className="max-w-md p-8 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-fog text-ink-muted">
          <Lock className="size-5" />
        </div>
        <h1 className="mt-4 text-lg font-bold">Su rol no tiene acceso a este módulo</h1>
        <p className="mt-2 text-sm text-ink-muted">Cambie a un perfil con permisos desde el selector de perfiles o consulte la matriz de roles y permisos.</p>
      </Card>
    </div>
  );
}
