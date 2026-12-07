"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, ChevronDown, FileWarning, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, Field, Input, Notice, Select, Textarea } from "@/components/ui/primitives";
import { ComunaBarrioFields, ImageInput } from "@/components/forms/fields";
import { EstadoReporteBadge } from "@/components/shared/status";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { crearReporte } from "@/lib/services/ciudadania";
import { reporteSchema, type ReporteInput } from "@/lib/validations";
import { AVISO_123, ESTADOS_REPORTE } from "@/lib/data/constants";
import { cn, formatDate, formatDateTime, todayISO } from "@/lib/utils";
import type { Reporte } from "@/types";

function NuevoReporte({ onVerMis }: { onVerMis: () => void }) {
  const { ciudadano } = useSesion();
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const [enviado, setEnviado] = useState<Reporte | null>(null);
  const { register, handleSubmit, watch, setValue, reset, formState: { errors, isSubmitting } } = useForm<ReporteInput>({
    resolver: zodResolver(reporteSchema),
    defaultValues: { tipoRiesgoId: "", comunaId: ciudadano?.comunaId ?? "", barrioId: ciudadano?.barrioId ?? "", fecha: todayISO(), descripcion: "", direccion: "" },
  });
  const foto = watch("foto");

  // Prellenar la ubicación con la del ciudadano cuando su perfil termine de cargar
  useEffect(() => {
    if (ciudadano && !watch("comunaId")) {
      setValue("comunaId", ciudadano.comunaId);
      setValue("barrioId", ciudadano.barrioId);
    }
  }, [ciudadano, watch, setValue]);

  const onSubmit = async (data: ReporteInput) => {
    try {
      const r = await crearReporte(data, ciudadano?.id);
      setEnviado(r);
      reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast("error", "No se pudo enviar el reporte", (e as Error).message);
    }
  };

  if (enviado) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-guadua" />
        <h2 className="mt-4 text-xl font-bold">Recibimos su reporte</h2>
        <p className="mt-2 text-sm text-ink-muted">Número de radicado</p>
        <p className="tabular mt-1 text-2xl font-bold tracking-wide text-brand">{enviado.radicado}</p>
        <p className="mt-4 text-sm text-ink-muted">El equipo del programa revisará la información. Puede consultar el estado en «Mis reportes». Este reporte no es una alerta oficial.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={onVerMis}>Ver mis reportes</Button>
          <Button variant="outline" onClick={() => setEnviado(null)}>Enviar otro reporte</Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Card className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <Field label="Tipo de riesgo" required error={errors.tipoRiesgoId?.message} className="sm:col-span-2">
          <div className="grid gap-2 sm:grid-cols-3">
            {cat.tiposRiesgo.filter((t) => t.activo).map((t) => (
              <label key={t.id} className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line p-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft/50">
                <input type="radio" value={t.id} {...register("tipoRiesgoId")} className="mt-0.5 accent-[rgb(var(--brand))]" />
                <span>
                  <span className="block font-medium">{t.nombre}</span>
                  {t.descripcion && <span className="mt-0.5 block text-xs text-ink-muted">{t.descripcion}</span>}
                </span>
              </label>
            ))}
          </div>
        </Field>
        <Field label="Descripción" required error={errors.descripcion?.message} className="sm:col-span-2" hint="¿Qué observa? ¿Desde cuándo? ¿Hay personas expuestas?" htmlFor="descripcion">
          <Textarea id="descripcion" aria-invalid={!!errors.descripcion} {...register("descripcion")} />
        </Field>
        <ComunaBarrioFields register={register} watch={watch} setValue={setValue} errors={errors} />
        <Field label="Dirección o ubicación" required error={errors.direccion?.message} htmlFor="direccion">
          <Input id="direccion" placeholder="Dirección o punto de referencia" aria-invalid={!!errors.direccion} {...register("direccion")} />
        </Field>
        <Field label="Fecha del reporte" required error={errors.fecha?.message} htmlFor="fecha">
          <Input id="fecha" type="date" max={todayISO()} {...register("fecha")} />
        </Field>
        <div className="sm:col-span-2">
          <ImageInput value={foto} onChange={(v) => setValue("foto", v)} label="Fotografía (opcional)" />
        </div>
      </Card>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full sm:w-auto">Enviar reporte</Button>
      </div>
    </form>
  );
}

function MisReportes() {
  const { ciudadano } = useSesion();
  const cat = useCatalogos();
  const { data: reportes } = useCollection("reportes");
  const [abierto, setAbierto] = useState<string | null>(null);
  const mis = reportes.filter((r) => r.ciudadanoId === ciudadano?.id);

  if (!mis.length) return <Card><EmptyState icon={<FileWarning />} title="Aún no ha enviado reportes" description="Cuando envíe un reporte podrá consultar aquí su estado." /></Card>;

  return (
    <div className="space-y-3">
      {mis.map((r) => {
        const open = abierto === r.id;
        const pasos = ESTADOS_REPORTE.filter((e) => e.id !== "descartado");
        const idx = pasos.findIndex((p) => p.id === r.estado);
        return (
          <Card key={r.id}>
            <button onClick={() => setAbierto(open ? null : r.id)} className="flex w-full items-center gap-3 p-4 text-left sm:p-5" aria-expanded={open}>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="tabular font-semibold">{r.radicado}</p>
                  <EstadoReporteBadge estado={r.estado} />
                </div>
                <p className="mt-1 truncate text-sm text-ink-muted">{cat.tipoRiesgo(r.tipoRiesgoId)} · {cat.barrio(r.barrioId)} · {formatDate(r.fecha)}</p>
              </div>
              <ChevronDown className={cn("size-5 shrink-0 text-ink-faint transition-transform", open && "rotate-180")} />
            </button>
            {open && (
              <div className="border-t border-line p-4 sm:p-5">
                {r.estado !== "descartado" && (
                  <ol className="mb-5 grid grid-cols-5 gap-1" aria-label="Progreso del reporte">
                    {pasos.map((p, i) => (
                      <li key={p.id} className="text-center">
                        <div className={cn("h-1.5 rounded-full", i <= idx ? "bg-guadua" : "bg-slate-200")} />
                        <p className={cn("mt-1.5 text-[11px] leading-tight", i <= idx ? "font-medium text-ink" : "text-ink-faint")}>{p.nombre}</p>
                      </li>
                    ))}
                  </ol>
                )}
                <p className="text-sm">{r.descripcion}</p>
                <p className="mt-2 text-sm text-ink-muted">{r.direccion}</p>
                {r.foto && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.foto} alt="Fotografía del reporte" className="mt-3 max-h-56 rounded-lg border border-line object-cover" />
                )}
                <h3 className="mt-5 text-sm font-semibold">Historial</h3>
                <ul className="mt-2 space-y-2 border-l-2 border-line pl-4">
                  {[...r.historial].reverse().map((h) => (
                    <li key={h.id} className="text-sm">
                      <span className="font-medium">{ESTADOS_REPORTE.find((e) => e.id === h.a)?.nombre}</span>
                      <span className="text-ink-muted"> · {formatDateTime(h.fecha)}</span>
                      {h.a === "descartado" && h.nota && <p className="text-xs text-ink-muted">Motivo: {h.nota}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function ReportesContent() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") === "mis" ? "mis" : "nuevo";
  const setTab = (t: string) => router.replace(t === "mis" ? "/portal-ciudadano/reportes?tab=mis" : "/portal-ciudadano/reportes", { scroll: false });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Reportar un riesgo</h1>
      <p className="mt-1 text-sm text-ink-muted">Informe situaciones de riesgo en su barrio para que el equipo del programa las revise.</p>

      <Notice tono="peligro" className="mt-5" title="¿Hay peligro inmediato?">
        {AVISO_123}{" "}
        <a href="tel:123" className="mt-2 inline-flex items-center gap-1 font-semibold underline"><Phone className="size-3.5" /> Llamar al 123</a>
      </Notice>

      <div className="mt-6 inline-flex rounded-lg border border-line bg-white p-1" role="tablist">
        {[["nuevo", "Nuevo reporte"], ["mis", "Mis reportes"]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("rounded-md px-4 py-1.5 text-sm font-medium", tab === id ? "bg-brand text-white" : "text-ink-muted hover:text-ink")}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5">{tab === "nuevo" ? <NuevoReporte onVerMis={() => setTab("mis")} /> : <MisReportes />}</div>
    </div>
  );
}

export default function ReportesPage() {
  return (
    <Suspense>
      <ReportesContent />
    </Suspense>
  );
}
