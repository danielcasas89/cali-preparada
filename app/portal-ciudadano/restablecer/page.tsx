"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Notice } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { restablecerSchema, type RestablecerInput } from "@/lib/validations";

export default function RestablecerPage() {
  return (
    <Suspense fallback={null}>
      <Restablecer />
    </Suspense>
  );
}

function Restablecer() {
  const token = useSearchParams().get("token") ?? "";
  const { toast } = useFeedback();
  const [listo, setListo] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RestablecerInput>({
    resolver: zodResolver(restablecerSchema),
    defaultValues: { contrasena: "", confirmarContrasena: "" },
  });

  const onSubmit = async (data: RestablecerInput) => {
    const r = await fetch("/api/ciudadanos/restablecer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, token }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return toast("error", "No pudimos cambiar la contraseña", d.error ?? "Intenta de nuevo.");
    setListo(true);
  };

  if (listo)
    return (
      <div className="mx-auto max-w-md py-4 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-guadua-soft text-guadua-dark"><CircleCheck className="size-7" /></span>
        <h1 className="mt-4 text-2xl font-extrabold">¡Listo! Ya tienes nueva contraseña</h1>
        <p className="mt-2 text-[15px] text-ink-muted">Ahora puedes ingresar con tu correo y la contraseña que acabas de crear.</p>
        <Link href="/portal-ciudadano/ingresar" className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-6 text-sm font-bold text-white hover:bg-brand-deep">Ingresar</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand"><KeyRound className="size-7" /></span>
        <h1 className="mt-4 text-2xl font-extrabold">Crea tu nueva contraseña</h1>
        <p className="mt-1 text-sm text-ink-muted">Usa al menos 8 caracteres. Mejor si mezclas letras y números.</p>
      </div>
      {!token ? (
        <Notice tono="alerta" className="mt-6">
          Este enlace no está completo. Ábrelo de nuevo desde el correo o <Link href="/portal-ciudadano/recuperar" className="font-semibold underline">pide uno nuevo</Link>.
        </Notice>
      ) : (
        <Card className="mt-6 rounded-2xl p-6">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Field label="Nueva contraseña" required error={errors.contrasena?.message} htmlFor="contrasena">
              <Input id="contrasena" type="password" autoComplete="new-password" aria-invalid={!!errors.contrasena} {...register("contrasena")} />
            </Field>
            <Field label="Confirma la contraseña" required error={errors.confirmarContrasena?.message} htmlFor="confirmarContrasena">
              <Input id="confirmarContrasena" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmarContrasena} {...register("confirmarContrasena")} />
            </Field>
            <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Guardar contraseña</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
