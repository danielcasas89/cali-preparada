"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, Checkbox, Field, Input, Select } from "@/components/ui/primitives";
import { ComunaBarrioFields } from "@/components/forms/fields";
import { useFeedback } from "@/components/providers/feedback-provider";
import { registroSchema, type RegistroInput } from "@/lib/validations";
import { registrarCiudadano } from "@/lib/services/ciudadania";
import { TIPOS_DOCUMENTO } from "@/lib/data/constants";
import type { Ciudadano } from "@/types";

/** Formulario de registro ciudadano. Al terminar deja la cuenta como sesión activa. */
export function RegistroForm({ onRegistrado }: { onRegistrado: (c: Ciudadano) => void }) {
  const { toast } = useFeedback();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<RegistroInput>({
    resolver: zodResolver(registroSchema),
    defaultValues: { tipoDocumento: "CC", comunaId: "", barrioId: "" },
  });

  const onSubmit = async (data: RegistroInput) => {
    try {
      const c = await registrarCiudadano(data);
      toast("exito", "Cuenta creada", c.numeroSorteo ? `¡Te damos la bienvenida, ${c.nombres}! Tu número para el sorteo es el ${c.numeroSorteo}.` : `¡Te damos la bienvenida, ${c.nombres}!`);
      onRegistrado(c);
    } catch (e) {
      toast("error", "No se pudo completar el registro", (e as Error).message);
    }
  };

  return (
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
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
          <Field label="Número de documento" required error={errors.numeroDocumento?.message} htmlFor="numeroDocumento">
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

        <Card className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div className="sm:col-span-2">
            <h2 className="font-semibold">Tu contraseña</h2>
            <p className="mt-0.5 text-sm text-ink-muted">Con tu correo y esta contraseña entras desde cualquier celular o computador.</p>
          </div>
          <Field label="Contraseña" required error={errors.contrasena?.message} hint="Mínimo 8 caracteres" htmlFor="contrasena">
            <Input id="contrasena" type="password" autoComplete="new-password" aria-invalid={!!errors.contrasena} {...register("contrasena")} />
          </Field>
          <Field label="Confirma la contraseña" required error={errors.confirmarContrasena?.message} htmlFor="confirmarContrasena">
            <Input id="confirmarContrasena" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmarContrasena} {...register("confirmarContrasena")} />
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
            <Checkbox {...register("aceptaTerminos")} label="Acepto los términos y condiciones de uso de la plataforma" />
            {errors.aceptaTerminos && <p className="ml-[30px] mt-1 text-xs text-peligro">{errors.aceptaTerminos.message}</p>}
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="secondary" size="lg" loading={isSubmitting} className="w-full sm:w-auto">Crear mi cuenta</Button>
        </div>
      </form>
  );
}
