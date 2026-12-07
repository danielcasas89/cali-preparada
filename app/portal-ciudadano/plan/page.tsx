"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Circle, MapPin, Pencil, Phone, Route, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Progress, Textarea } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import { avancePlan, guardarPlan } from "@/lib/services/ciudadania";
import { planSchema, type PlanInput } from "@/lib/validations";
import { cn, formatDateTime } from "@/lib/utils";
import type { PlanFamiliar } from "@/types";

const vacio: PlanInput = {
  direccion: "",
  integrantes: 0,
  apoyoEspecial: "",
  contactoPrincipal: { nombre: "", telefono: "", parentesco: "" },
  contactoAlterno: { nombre: "", telefono: "", parentesco: "" },
  puntoEncuentroBarrio: "",
  puntoEncuentroExterno: "",
  rutaEvacuacion: "",
  informacionAdicional: "",
};

export default function PlanPage() {
  const { ciudadano } = useSesion();
  const { data: planes, loading } = useCollection("planes");
  const { toast } = useFeedback();
  const plan = planes.find((p) => p.id === ciudadano?.id);
  const [editando, setEditando] = useState(false);

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<PlanInput>({
    resolver: zodResolver(planSchema),
    defaultValues: vacio,
  });

  useEffect(() => {
    if (loading) return;
    reset(plan ? { ...vacio, ...plan } : { ...vacio, direccion: ciudadano?.direccion ?? "" });
    if (!plan) setEditando(true);
  }, [loading, plan, ciudadano, reset]);

  if (!ciudadano || loading) return null;

  const valores = watch();
  const avanceVivo = avancePlan({ ...(valores as PlanFamiliar), integrantes: Number(valores.integrantes) || 0 });
  const avance = editando ? avanceVivo : avancePlan(plan);

  const onSubmit = async (data: PlanInput) => {
    await guardarPlan(ciudadano.id, data);
    toast("exito", "Plan familiar guardado", `Su plan está ${avancePlan({ ...data, id: "", actualizado: "" })}% diligenciado.`);
    setEditando(false);
  };

  const checklist: [string, boolean][] = [
    ["Dirección del hogar", !!(editando ? valores.direccion : plan?.direccion)],
    ["Integrantes", (editando ? Number(valores.integrantes) : plan?.integrantes ?? 0) > 0],
    ["Personas con apoyo especial", !!(editando ? valores.apoyoEspecial : plan?.apoyoEspecial)],
    ["Contacto principal", !!(editando ? valores.contactoPrincipal?.nombre && valores.contactoPrincipal?.telefono : plan?.contactoPrincipal.nombre && plan?.contactoPrincipal.telefono)],
    ["Contacto alternativo", !!(editando ? valores.contactoAlterno?.nombre && valores.contactoAlterno?.telefono : plan?.contactoAlterno.nombre && plan?.contactoAlterno.telefono)],
    ["Punto de encuentro en el barrio", !!(editando ? valores.puntoEncuentroBarrio : plan?.puntoEncuentroBarrio)],
    ["Punto de encuentro fuera del barrio", !!(editando ? valores.puntoEncuentroExterno : plan?.puntoEncuentroExterno)],
    ["Ruta de evacuación", !!(editando ? valores.rutaEvacuacion : plan?.rutaEvacuacion)],
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Mi plan familiar</h1>
            <p className="mt-1 text-sm text-ink-muted">Acuerden qué hará cada integrante del hogar si ocurre un sismo.</p>
          </div>
          {!editando && (
            <Button variant="outline" onClick={() => setEditando(true)}>
              <Pencil /> Editar plan
            </Button>
          )}
        </div>

        {editando ? (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
            <Card className="grid gap-4 p-5 sm:grid-cols-2">
              <h2 className="font-semibold sm:col-span-2">Hogar</h2>
              <Field label="Dirección del hogar" className="sm:col-span-2" htmlFor="direccion">
                <Input id="direccion" {...register("direccion")} />
              </Field>
              <Field label="Número de integrantes" error={errors.integrantes?.message} htmlFor="integrantes">
                <Input id="integrantes" type="number" min={0} inputMode="numeric" {...register("integrantes")} />
              </Field>
              <Field label="Personas que requieren apoyo especial" hint="Niños pequeños, personas mayores, con discapacidad o gestantes" htmlFor="apoyoEspecial">
                <Input id="apoyoEspecial" {...register("apoyoEspecial")} />
              </Field>
            </Card>

            {(["contactoPrincipal", "contactoAlterno"] as const).map((k) => (
              <Card key={k} className="grid gap-4 p-5 sm:grid-cols-3">
                <h2 className="font-semibold sm:col-span-3">{k === "contactoPrincipal" ? "Contacto principal" : "Contacto alternativo"}</h2>
                <Field label="Nombre" htmlFor={`${k}.nombre`}>
                  <Input id={`${k}.nombre`} {...register(`${k}.nombre`)} />
                </Field>
                <Field label="Teléfono" error={errors[k]?.telefono?.message} htmlFor={`${k}.telefono`}>
                  <Input id={`${k}.telefono`} type="tel" {...register(`${k}.telefono`)} />
                </Field>
                <Field label="Parentesco" htmlFor={`${k}.parentesco`}>
                  <Input id={`${k}.parentesco`} {...register(`${k}.parentesco`)} />
                </Field>
              </Card>
            ))}

            <Card className="grid gap-4 p-5 sm:grid-cols-2">
              <h2 className="font-semibold sm:col-span-2">Puntos de encuentro y evacuación</h2>
              <Field label="Punto de encuentro dentro del barrio" htmlFor="pb">
                <Input id="pb" placeholder="Ej.: parque principal" {...register("puntoEncuentroBarrio")} />
              </Field>
              <Field label="Punto de encuentro fuera del barrio" htmlFor="pe">
                <Input id="pe" placeholder="Ej.: casa de un familiar" {...register("puntoEncuentroExterno")} />
              </Field>
              <Field label="Ruta de evacuación" className="sm:col-span-2" hint="Describa el recorrido desde su vivienda hasta un lugar abierto y seguro" htmlFor="ruta">
                <Textarea id="ruta" {...register("rutaEvacuacion")} />
              </Field>
              <Field label="Información adicional" className="sm:col-span-2" hint="Medicamentos, mascotas, documentos o cualquier dato útil" htmlFor="info">
                <Textarea id="info" {...register("informacionAdicional")} />
              </Field>
            </Card>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {plan && (
                <Button variant="outline" onClick={() => { reset({ ...vacio, ...plan }); setEditando(false); }}>Cancelar</Button>
              )}
              <Button type="submit" variant="secondary" loading={isSubmitting}>Guardar plan</Button>
            </div>
          </form>
        ) : plan ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Card className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold"><Users className="size-4 text-guadua" /> Hogar</div>
              <p className="mt-3 text-sm">{plan.direccion || "Sin dirección"}</p>
              <p className="mt-1 text-sm text-ink-muted">{plan.integrantes} integrantes</p>
              {plan.apoyoEspecial && <p className="mt-2 text-sm"><span className="text-ink-muted">Apoyo especial:</span> {plan.apoyoEspecial}</p>}
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold"><Phone className="size-4 text-guadua" /> Contactos</div>
              {[plan.contactoPrincipal, plan.contactoAlterno].map((c, i) => (
                <div key={i} className="mt-3 text-sm">
                  <p className="text-xs text-ink-muted">{i === 0 ? "Principal" : "Alternativo"}</p>
                  {c.nombre ? (
                    <p>{c.nombre} {c.parentesco && <span className="text-ink-muted">({c.parentesco})</span>} · <a className="text-brand underline-offset-2 hover:underline" href={`tel:${c.telefono.replace(/\s/g, "")}`}>{c.telefono}</a></p>
                  ) : <p className="text-ink-faint">Pendiente</p>}
                </div>
              ))}
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-guadua" /> Puntos de encuentro</div>
              <p className="mt-3 text-xs text-ink-muted">En el barrio</p>
              <p className="text-sm">{plan.puntoEncuentroBarrio || <span className="text-ink-faint">Pendiente</span>}</p>
              <p className="mt-2 text-xs text-ink-muted">Fuera del barrio</p>
              <p className="text-sm">{plan.puntoEncuentroExterno || <span className="text-ink-faint">Pendiente</span>}</p>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold"><Route className="size-4 text-guadua" /> Ruta de evacuación</div>
              <p className="mt-3 whitespace-pre-line text-sm">{plan.rutaEvacuacion || <span className="text-ink-faint">Pendiente</span>}</p>
              {plan.informacionAdicional && <p className="mt-3 whitespace-pre-line text-sm text-ink-muted">{plan.informacionAdicional}</p>}
            </Card>
          </div>
        ) : null}
      </div>

      <aside className="lg:sticky lg:top-32 lg:self-start">
        <Card className="p-5">
          <p className="text-sm text-ink-muted">Diligenciamiento</p>
          <p className="tabular mt-1 text-3xl font-bold">{avance}%</p>
          <Progress className="mt-3" value={avance} tono="guadua" label="Diligenciamiento del plan" />
          <ul className="mt-5 space-y-2.5">
            {checklist.map(([label, ok]) => (
              <li key={label} className={cn("flex items-center gap-2.5 text-sm", ok ? "text-ink" : "text-ink-muted")}>
                {ok ? <CheckCircle2 className="size-4 shrink-0 text-guadua" /> : <Circle className="size-4 shrink-0 text-ink-faint" />}
                {label}
              </li>
            ))}
          </ul>
          {plan && <p className="mt-5 text-xs text-ink-faint">Última actualización: {formatDateTime(plan.actualizado)}</p>}
        </Card>
      </aside>
    </div>
  );
}
