"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/ui/primitives";
import { ComunaBarrioFields } from "./fields";
import { useCatalogos } from "@/lib/hooks/use-data";
import { hogarSchema, type HogarInput } from "@/lib/validations";
import { ESTADOS_CARACTERIZACION, INSCRIPCION, MEDIOS_INFORMACION, NIVELES_DANO, RESIDENCIA } from "@/lib/data/constants";
import { todayISO } from "@/lib/utils";

export const hogarVacio: HogarInput = {
  jefeHogar: "",
  documento: "",
  telefono: "",
  comunaId: "",
  barrioId: "",
  direccion: "",
  tipoViviendaId: "",
  integrantes: 1,
  ninos: 0,
  mayores: 0,
  discapacidad: 0,
  gestantes: 0,
  cuidadoPermanente: 0,
  danos: "ninguno",
  conceptoTecnico: false,
  evacuacion: false,
  residenciaActual: "misma_vivienda",
  inscripcionRegistro: "no",
  tienePlan: false,
  tienePuntoEncuentro: false,
  tieneMaleta: false,
  conoceRutas: false,
  conoceLineas: false,
  conductaDurante: "",
  conductaFutura: "",
  mediosInformacion: [],
  telefonoInteligente: false,
  accesoInternet: false,
  apoyoPsicosocial: false,
  ayudasTecnicas: false,
  orientacionVivienda: false,
  consentimiento: false,
  autorizaDatos: false,
  estado: "borrador",
  encuestador: "",
  fechaEncuesta: todayISO(),
};

function Section({ letter, title, children }: { letter: string; title: string; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line bg-fog/50 px-5 py-3">
        <span className="grid size-7 place-items-center rounded-md bg-brand text-xs font-bold text-white">{letter}</span>
        <h2 className="font-semibold">{title}</h2>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </Card>
  );
}

export function HogarForm({ defaultValues, onSubmit, onCancel, submitLabel }: { defaultValues: HogarInput; onSubmit: (v: HogarInput) => Promise<void>; onCancel: () => void; submitLabel: string }) {
  const cat = useCatalogos();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<HogarInput>({
    resolver: zodResolver(hogarSchema),
    defaultValues,
  });
  const num = (name: keyof HogarInput, label: string) => (
    <Field label={label} error={errors[name]?.message as string} htmlFor={name}>
      <Input id={name} type="number" min={0} inputMode="numeric" aria-invalid={!!errors[name]} {...register(name)} />
    </Field>
  );
  const check = (name: keyof HogarInput, label: string) => <Checkbox {...register(name)} label={label} />;
  const hayErrores = Object.keys(errors).length > 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Notice>
        Formulario administrativo para digitalizar la información de las encuestas de caracterización diligenciadas en territorio. No reemplaza el procedimiento físico del proyecto.
      </Notice>

      <Section letter="A" title="Identificación y ubicación">
        <Field label="Persona encuestada (jefe de hogar)" required error={errors.jefeHogar?.message} htmlFor="jefeHogar">
          <Input id="jefeHogar" aria-invalid={!!errors.jefeHogar} {...register("jefeHogar")} />
        </Field>
        <Field label="Documento" required error={errors.documento?.message} hint="Dato ficticio" htmlFor="documento">
          <Input id="documento" aria-invalid={!!errors.documento} {...register("documento")} />
        </Field>
        <Field label="Teléfono" error={errors.telefono?.message} htmlFor="telefono">
          <Input id="telefono" type="tel" {...register("telefono")} />
        </Field>
        <ComunaBarrioFields register={register} watch={watch} setValue={setValue} errors={errors} />
        <Field label="Dirección" required error={errors.direccion?.message} htmlFor="direccion">
          <Input id="direccion" aria-invalid={!!errors.direccion} {...register("direccion")} />
        </Field>
        <Field label="Tipo de vivienda" required error={errors.tipoViviendaId?.message} htmlFor="tipoViviendaId">
          <Select id="tipoViviendaId" aria-invalid={!!errors.tipoViviendaId} {...register("tipoViviendaId")}>
            <option value="">Seleccione…</option>
            {cat.tiposVivienda.filter((t) => t.activo).map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </Select>
        </Field>
      </Section>

      <Section letter="B" title="Composición del hogar">
        {num("integrantes", "Número de integrantes")}
        {num("ninos", "Niños y niñas")}
        {num("mayores", "Personas mayores")}
        {num("discapacidad", "Personas con discapacidad")}
        {num("gestantes", "Gestantes")}
        {num("cuidadoPermanente", "Personas que requieren cuidado permanente")}
      </Section>

      <Section letter="C" title="Afectación por el sismo">
        <Field label="Daños reportados en la vivienda" htmlFor="danos">
          <Select id="danos" {...register("danos")}>{NIVELES_DANO.map((n) => <option key={n.id} value={n.id}>{n.nombre}</option>)}</Select>
        </Field>
        <Field label="Lugar actual de residencia" htmlFor="residenciaActual">
          <Select id="residenciaActual" {...register("residenciaActual")}>{RESIDENCIA.map((n) => <option key={n.id} value={n.id}>{n.nombre}</option>)}</Select>
        </Field>
        <Field label="Inscripción en RUFE o RUD" htmlFor="inscripcionRegistro">
          <Select id="inscripcionRegistro" {...register("inscripcionRegistro")}>{INSCRIPCION.map((n) => <option key={n.id} value={n.id}>{n.nombre}</option>)}</Select>
        </Field>
        <div className="flex flex-col gap-3 sm:col-span-2 lg:col-span-3 sm:flex-row sm:gap-8">
          {check("conceptoTecnico", "Recibió concepto técnico")}
          {check("evacuacion", "La vivienda fue evacuada")}
        </div>
      </Section>

      <Section letter="D" title="Preparación">
        {check("tienePlan", "Tiene plan familiar")}
        {check("tienePuntoEncuentro", "Tiene punto de encuentro")}
        {check("tieneMaleta", "Tiene maleta de emergencia")}
        {check("conoceRutas", "Conoce rutas de evacuación")}
        {check("conoceLineas", "Conoce líneas de emergencia")}
      </Section>

      <Section letter="E" title="Conocimientos y conductas">
        <Field label="¿Qué hizo el hogar durante el sismo?" className="sm:col-span-2 lg:col-span-3" htmlFor="conductaDurante">
          <Textarea id="conductaDurante" className="min-h-[72px]" {...register("conductaDurante")} />
        </Field>
        <Field label="¿Qué haría actualmente ante un nuevo sismo?" className="sm:col-span-2 lg:col-span-3" htmlFor="conductaFutura">
          <Textarea id="conductaFutura" className="min-h-[72px]" {...register("conductaFutura")} />
        </Field>
      </Section>

      <Section letter="F" title="Información y comunicación">
        <fieldset className="sm:col-span-2 lg:col-span-3">
          <legend className="mb-2 text-[13px] font-medium">Medios por los que se informa</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {MEDIOS_INFORMACION.map((m) => <Checkbox key={m} value={m} {...register("mediosInformacion")} label={m} />)}
          </div>
        </fieldset>
        {check("telefonoInteligente", "Tiene teléfono inteligente")}
        {check("accesoInternet", "Tiene acceso a internet")}
      </Section>

      <Section letter="G" title="Necesidades de apoyo">
        {check("apoyoPsicosocial", "Apoyo psicosocial")}
        {check("ayudasTecnicas", "Ayudas técnicas")}
        {check("orientacionVivienda", "Orientación sobre vivienda")}
      </Section>

      <Section letter="H" title="Autorización y gestión de la encuesta">
        <div className="space-y-3 sm:col-span-2 lg:col-span-3">
          {check("consentimiento", "La persona encuestada otorgó consentimiento informado")}
          {check("autorizaDatos", "Autorizó el tratamiento de datos personales (Ley 1581 de 2012)")}
          {errors.consentimiento && <p className="text-xs text-peligro">{errors.consentimiento.message}</p>}
        </div>
        <Field label="Encuestador" required error={errors.encuestador?.message} htmlFor="encuestador">
          <Input id="encuestador" aria-invalid={!!errors.encuestador} {...register("encuestador")} />
        </Field>
        <Field label="Fecha de la encuesta" required error={errors.fechaEncuesta?.message} htmlFor="fechaEncuesta">
          <Input id="fechaEncuesta" type="date" max={todayISO()} {...register("fechaEncuesta")} />
        </Field>
        <Field label="Estado de la caracterización" htmlFor="estado">
          <Select id="estado" {...register("estado")}>{ESTADOS_CARACTERIZACION.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</Select>
        </Field>
      </Section>

      {hayErrores && <Notice tono="peligro">Revise los campos marcados antes de guardar.</Notice>}

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-2 border-t border-line bg-fog/95 px-4 py-3 backdrop-blur sm:mx-0 sm:flex-row sm:justify-end sm:rounded-card sm:border sm:bg-white">
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" loading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  );
}
