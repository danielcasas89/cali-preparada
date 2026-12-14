"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Field, Input } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { recuperarSchema, type RecuperarInput } from "@/lib/validations";

export default function RecuperarPage() {
  const { toast } = useFeedback();
  const [enviadoA, setEnviadoA] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RecuperarInput>({
    resolver: zodResolver(recuperarSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: RecuperarInput) => {
    const r = await fetch("/api/ciudadanos/recuperar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return toast("error", "No pudimos enviar el correo", d.error ?? "Intenta de nuevo en unos minutos.");
    setEnviadoA(data.email.trim());
  };

  if (enviadoA)
    return (
      <div className="mx-auto max-w-md py-4 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-guadua-soft text-guadua-dark"><MailCheck className="size-7" /></span>
        <h1 className="mt-4 text-2xl font-extrabold">Revisa tu correo</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
          Si hay una cuenta con <b className="text-ink">{enviadoA}</b>, te enviamos un enlace para crear una nueva contraseña. Vence en 60 minutos.
        </p>
        <p className="mt-3 text-sm text-ink-muted">¿No te llegó? Revisa la carpeta de correo no deseado o vuelve a pedirlo en unos minutos.</p>
        <Link href="/portal-ciudadano/ingresar" className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-6 text-sm font-bold text-white hover:bg-brand-deep">Volver a ingresar</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand"><KeyRound className="size-7" /></span>
        <h1 className="mt-4 text-2xl font-extrabold">¿Olvidaste tu contraseña?</h1>
        <p className="mt-1 text-sm text-ink-muted">Escribe el correo con el que te registraste y te enviamos un enlace para crear una nueva.</p>
      </div>
      <Card className="mt-6 rounded-2xl p-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Correo electrónico" required error={errors.email?.message} htmlFor="email">
            <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          </Field>
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Enviar enlace</Button>
        </form>
      </Card>
      <p className="mt-5 text-center text-sm text-ink-muted">
        ¿Te acordaste? <Link href="/portal-ciudadano/ingresar" className="font-semibold text-brand underline">Ingresa aquí</Link>
      </p>
    </div>
  );
}
