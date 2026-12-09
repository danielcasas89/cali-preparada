"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Notice, Select } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { ingresoSchema, type IngresoInput } from "@/lib/validations";
import { ingresarCiudadano } from "@/lib/services/ciudadania";
import { TIPOS_DOCUMENTO } from "@/lib/data/constants";

export default function IngresarPage() {
  const router = useRouter();
  const { toast } = useFeedback();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<IngresoInput>({
    resolver: zodResolver(ingresoSchema),
    defaultValues: { tipoDocumento: "CC", numeroDocumento: "" },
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
        <p className="mt-1 text-sm text-ink-muted">Para reportar una emergencia y responder la encuesta.</p>
      </div>
      <Card className="mt-6 rounded-2xl p-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Tipo de documento" required htmlFor="tipoDocumento">
            <Select id="tipoDocumento" {...register("tipoDocumento")}>
              {TIPOS_DOCUMENTO.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </Select>
          </Field>
          <Field label="Número de documento" required error={errors.numeroDocumento?.message} htmlFor="numeroDocumento">
            <Input id="numeroDocumento" inputMode="numeric" autoComplete="username" aria-invalid={!!errors.numeroDocumento} {...register("numeroDocumento")} />
          </Field>
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Ingresar</Button>
        </form>
        <Notice tono="info" className="mt-4">Ingreso simulado para la demostración: basta con el documento. La versión final pedirá contraseña o un código enviado al celular.</Notice>
      </Card>
      <p className="mt-5 text-center text-sm text-ink-muted">
        ¿Todavía no tiene cuenta? <Link href="/portal-ciudadano/registro" className="font-semibold text-brand underline">Regístrese</Link>
      </p>
    </div>
  );
}
