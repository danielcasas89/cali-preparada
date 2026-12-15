"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CheckCircle2, ChevronRight, Circle, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Progress, Textarea } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import { avancePlan, guardarPlan } from "@/lib/services/ciudadania";
import { PASOS_PLAN } from "@/lib/services/portal-helpers";
import { PreparateTabs } from "@/components/layout/preparate-tabs";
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

function PlanContent() {
  const params = useSearchParams();
  const router = useRouter();
  const pasoParam = params.get("paso");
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

  // ?paso=<id> abre el formulario en el campo de ese paso (enlace desde «Su siguiente paso»)
  useEffect(() => {
    if (loading || !pasoParam) return;
    const paso = PASOS_PLAN.find((p) => p.id === pasoParam);
    if (paso) irAPaso(paso.campo);
    router.replace("/portal-ciudadano/plan", { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, pasoParam]);

  function irAPaso(campo: string) {
    setEditando(true);
    window.setTimeout(() => {
      const el = document.getElementById(campo);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    }, 60);
  }

  if (!ciudadano || loading) return null;

  const valores = watch();
  const avanceVivo = avancePlan({ ...(valores as PlanFamiliar), integrantes: Number(valores.integrantes) || 0 });
  const avance = editando ? avanceVivo : avancePlan(plan);

  const onSubmit = async (data: PlanInput) => {
    try {
      await guardarPlan(ciudadano.id, data);
    } catch (e) {
      return toast("error", "No se pudo guardar el plan", (e as Error).message);
    }
    toast("exito", "Plan familiar guardado", `Tu plan está ${avancePlan({ ...data, id: "", actualizado: "" })}% diligenciado.`);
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

  const hechos = plan ? PASOS_PLAN.filter((p) => p.completo(plan)).length : 0;
  const actual = plan ? PASOS_PLAN.findIndex((p) => !p.completo(plan)) : 0;

  return (
    <div className="space-y-6">
    <PreparateTabs />
    <div className={cn("grid gap-6", editando ? "lg:grid-cols-[1fr_300px]" : "max-w-3xl")}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Mi plan familiar</h1>
            <p className="mt-1 text-sm text-ink-muted">Acuerden qué hará cada integrante del hogar si ocurre un sismo.</p>
          </div>
          {!editando && (
            <Button variant="outline" onClick={() => setEditando(true)}>
              <Pencil /> Editar todo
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
              <Field label="Punto de encuentro dentro del barrio" htmlFor="puntoEncuentroBarrio">
                <Input id="puntoEncuentroBarrio" placeholder="Ej.: parque principal" {...register("puntoEncuentroBarrio")} />
              </Field>
              <Field label="Punto de encuentro fuera del barrio" htmlFor="puntoEncuentroExterno">
                <Input id="puntoEncuentroExterno" placeholder="Ej.: casa de un familiar" {...register("puntoEncuentroExterno")} />
              </Field>
              <Field label="Ruta de evacuación" className="sm:col-span-2" hint="Describe el recorrido desde tu casa hasta un lugar abierto y seguro" htmlFor="rutaEvacuacion">
                <Textarea id="rutaEvacuacion" {...register("rutaEvacuacion")} />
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
          <div className="mt-6 space-y-3">
            <Card className="flex items-center gap-4 rounded-2xl p-5">
              <div className="relative size-16 shrink-0">
                <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden>
                  <circle cx="40" cy="40" r="32" fill="none" stroke="#E3E8EE" strokeWidth="9" />
                  <circle cx="40" cy="40" r="32" fill="none" stroke="rgb(var(--brand))" strokeWidth="9" strokeLinecap="round" strokeDasharray={2 * Math.PI * 32} strokeDashoffset={2 * Math.PI * 32 * (1 - hechos / PASOS_PLAN.length)} />
                </svg>
                <span className="tabular absolute inset-0 grid place-items-center text-sm font-extrabold">{hechos}/{PASOS_PLAN.length}</span>
              </div>
              <div>
                <p className="font-extrabold">{avance === 100 ? "¡Tu plan está completo!" : `Tu plan va en ${avance}%`}</p>
                <p className="mt-0.5 text-[13px] text-ink-muted">{avance === 100 ? "Repásalo con tu familia y actualízalo si algo cambia." : "Completa los pasos en orden. Puedes guardar y seguir después."}</p>
                <p className="mt-1 text-xs text-ink-faint">Última actualización: {formatDateTime(plan.actualizado)}</p>
              </div>
            </Card>
            <ol className="space-y-2.5" aria-label="Pasos del plan familiar">
              {PASOS_PLAN.map((paso, i) => {
                const ok = paso.completo(plan);
                const esActual = i === actual;
                return (
                  <li key={paso.id}>
                    <button
                      onClick={() => irAPaso(paso.campo)}
                      className={cn(
                        "flex w-full items-center gap-4 rounded-2xl border bg-white px-4 py-3.5 text-left transition-colors hover:border-brand/40 sm:px-5",
                        esActual ? "border-2 border-brand" : "border-line",
                      )}
                    >
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold", ok ? "bg-guadua text-white" : esActual ? "bg-brand text-white" : "bg-slate-100 text-ink-muted")}>
                        {ok ? <Check className="size-4" /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{paso.titulo}</span>
                        <span className={cn("block truncate text-[13px]", ok ? "text-ink-muted" : esActual ? "font-semibold text-brand" : "text-ink-faint")}>
                          {ok ? paso.resumen(plan) : esActual ? `Siguiente · ${paso.minutos} min` : "Pendiente"}
                        </span>
                      </span>
                      <span className="hidden text-sm font-bold text-brand sm:inline">{ok ? "Editar" : "Completar"}</span>
                      <ChevronRight className={cn("size-5 shrink-0", esActual ? "text-brand" : "text-ink-faint")} />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}
      </div>

      {editando && (
      <aside className="lg:sticky lg:top-20 lg:self-start">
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
      )}
    </div>
    </div>
  );
}

export default function PlanPage() {
  return (
    <Suspense>
      <PlanContent />
    </Suspense>
  );
}
