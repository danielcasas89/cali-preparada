"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Checkbox, Field, Input, Notice, Select } from "@/components/ui/primitives";
import { ComunaBarrioFields } from "@/components/forms/fields";
import { useFeedback } from "@/components/providers/feedback-provider";
import { registroSchema, type RegistroInput } from "@/lib/validations";
import { registrarCiudadano } from "@/lib/services/ciudadania";
import { AVISO_RUFE, TIPOS_DOCUMENTO } from "@/lib/data/constants";
import type { Ciudadano } from "@/types";

export default function RegistroPage() {
  const { toast } = useFeedback();
  const [registrado, setRegistrado] = useState<Ciudadano | null>(null);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<RegistroInput>({
    resolver: zodResolver(registroSchema),
    defaultValues: { tipoDocumento: "CC", comunaId: "", barrioId: "" },
  });

  const onSubmit = async (data: RegistroInput) => {
    try {
      const c = await registrarCiudadano(data);
      setRegistrado(c);
      toast("exito", "Registro completado", "Ahora navega el portal con este perfil.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast("error", "No se pudo completar el registro", (e as Error).message);
    }
  };

  if (registrado) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-guadua" />
        <h1 className="mt-4 text-xl font-bold">Bienvenida o bienvenido, {registrado.nombres}</h1>
        <p className="mt-2 text-sm text-ink-muted">Su registro de demostración quedó guardado en este navegador. El siguiente paso es preparar su plan familiar.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/portal-ciudadano/plan" className={buttonVariants({ variant: "secondary" })}>Crear mi plan familiar</Link>
          <Link href="/portal-ciudadano" className={buttonVariants({ variant: "outline" })}>Ir al inicio</Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Registro ciudadano</h1>
      <p className="mt-1 text-sm text-ink-muted">Regístrese para guardar su plan familiar, revisar su kit y hacer seguimiento a sus reportes.</p>

      <Notice tono="alerta" className="mt-5">{AVISO_RUFE}</Notice>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-6">
        <Card className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="font-semibold sm:col-span-2">Datos personales</h2>
          <Field label="Nombres" required error={errors.nombres?.message} htmlFor="nombres">
            <Input id="nombres" autoComplete="given-name" aria-invalid={!!errors.nombres} {...register("nombres")} />
          </Field>
          <Field label="Apellidos" required error={errors.apellidos?.message} htmlFor="apellidos">
            <Input id="apellidos" autoComplete="family-name" aria-invalid={!!errors.apellidos} {...register("apellidos")} />
          </Field>
          <Field label="Tipo de documento" required htmlFor="tipoDocumento">
            <Select id="tipoDocumento" {...register("tipoDocumento")}>
              {TIPOS_DOCUMENTO.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </Select>
          </Field>
          <Field label="Número de documento" required error={errors.numeroDocumento?.message} hint="Use un número ficticio para la demostración." htmlFor="numeroDocumento">
            <Input id="numeroDocumento" inputMode="numeric" aria-invalid={!!errors.numeroDocumento} {...register("numeroDocumento")} />
          </Field>
          <Field label="Teléfono" required error={errors.telefono?.message} htmlFor="telefono">
            <Input id="telefono" type="tel" autoComplete="tel" aria-invalid={!!errors.telefono} {...register("telefono")} />
          </Field>
          <Field label="Correo electrónico" required error={errors.email?.message} htmlFor="email">
            <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          </Field>
        </Card>

        <Card className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="font-semibold sm:col-span-2">Ubicación</h2>
          <ComunaBarrioFields register={register} watch={watch} setValue={setValue} errors={errors} />
          <Field label="Dirección" required error={errors.direccion?.message} className="sm:col-span-2" htmlFor="direccion">
            <Input id="direccion" placeholder="Ej.: Carrera 10 # 5-20" aria-invalid={!!errors.direccion} {...register("direccion")} />
          </Field>
        </Card>

        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-semibold">Autorizaciones</h2>
          <div>
            <Checkbox
              {...register("autorizaDatos")}
              label="Autorizo el tratamiento de mis datos personales"
              description={<>Conforme a la Ley 1581 de 2012, para fines de preparación y gestión del riesgo. <Link href="/portal-ciudadano/privacidad" className="text-brand underline" target="_blank">Leer la política</Link>.</>}
            />
            {errors.autorizaDatos && <p className="ml-[30px] mt-1 text-xs text-peligro">{errors.autorizaDatos.message}</p>}
          </div>
          <div>
            <Checkbox {...register("aceptaTerminos")} label="Acepto los términos y condiciones de uso de la plataforma" description="Entiendo que es un entorno de demostración con datos ficticios." />
            {errors.aceptaTerminos && <p className="ml-[30px] mt-1 text-xs text-peligro">{errors.aceptaTerminos.message}</p>}
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="secondary" size="lg" loading={isSubmitting} className="w-full sm:w-auto">Completar registro</Button>
        </div>
      </form>
    </div>
  );
}
