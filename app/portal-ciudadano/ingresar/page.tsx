"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Field, Input } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { ingresoSchema, type IngresoInput } from "@/lib/validations";
import { ingresarCiudadano } from "@/lib/services/ciudadania";

export default function IngresarPage() {
  const router = useRouter();
  const { toast } = useFeedback();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<IngresoInput>({
    resolver: zodResolver(ingresoSchema),
    defaultValues: { email: "", contrasena: "" },
  });

  const onSubmit = async (data: IngresoInput) => {
    try {
      const c = await ingresarCiudadano(data);
      toast("exito", `Hola, ${c.nombres}`);
      router.push("/portal-ciudadano");
    } catch (e) {
      toast("error", "No pudimos ingresar", (e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand"><LogIn className="size-7" /></span>
        <h1 className="mt-4 text-2xl font-extrabold">Ingresar a mi cuenta</h1>
        <p className="mt-1 text-sm text-ink-muted">Entra para reportar una emergencia y responder la encuesta.</p>
      </div>
      <Card className="mt-6 rounded-2xl p-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Correo electrónico" required error={errors.email?.message} htmlFor="email">
            <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field label="Contraseña" required error={errors.contrasena?.message} htmlFor="contrasena">
            <Input id="contrasena" type="password" autoComplete="current-password" aria-invalid={!!errors.contrasena} {...register("contrasena")} />
          </Field>
          <div className="-mt-1 text-right">
            <Link href="/portal-ciudadano/recuperar" className="text-sm font-semibold text-brand hover:underline">¿Olvidaste tu contraseña?</Link>
          </div>
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Ingresar</Button>
        </form>
      </Card>
      <p className="mt-5 text-center text-sm text-ink-muted">
        ¿Todavía no tienes cuenta? <Link href="/portal-ciudadano/registro" className="font-semibold text-brand underline">Regístrate</Link>
      </p>
    </div>
  );
}
