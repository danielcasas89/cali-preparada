"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BrickWall, Building2, Check, CheckCircle2, ChevronDown, Copy, ChevronLeft, ChevronRight, CircleHelp, Droplets, FileWarning, Phone, UtilityPole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, Field, Input, Notice, Textarea } from "@/components/ui/primitives";
import { ComunaBarrioFields, ImageInput } from "@/components/forms/fields";
import { UbicacionGPS, type PuntoGPS } from "@/components/portal/ubicacion-gps";
import { EstadoReporteBadge } from "@/components/shared/status";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { crearReporte, sincronizarMisReportes } from "@/lib/services/ciudadania";
import { reporteSchema, type ReporteInput } from "@/lib/validations";
import { AVISO_123, ESTADOS_REPORTE } from "@/lib/data/constants";
import { cn, formatDate, formatDateTime, todayISO } from "@/lib/utils";
import type { Reporte } from "@/types";

const ICONOS_RIESGO: Record<string, typeof Building2> = { grietas: Building2, muros: BrickWall, postes: UtilityPole, escapes: Droplets, otros: CircleHelp };
const PASOS = ["Tipo de riesgo", "Ubicación y detalles", "Confirmar"];
const CAMPOS_PASO: (keyof ReporteInput)[][] = [["tipoRiesgoId"], ["descripcion", "comunaId", "barrioId", "direccion", "fecha"], []];

function NuevoReporte({ onVerMis }: { onVerMis: () => void }) {
  const { ciudadano } = useSesion();
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const [enviado, setEnviado] = useState<Reporte | null>(null);
  const [paso, setPaso] = useState(0);
  const { register, handleSubmit, watch, setValue, reset, trigger, getValues, formState: { errors, isSubmitting } } = useForm<ReporteInput>({
    resolver: zodResolver(reporteSchema),
    defaultValues: { tipoRiesgoId: "", comunaId: ciudadano?.comunaId ?? "", barrioId: ciudadano?.barrioId ?? "", fecha: todayISO(), descripcion: "", direccion: "" },
  });
  const foto = watch("foto");
  const [gps, setGps] = useState<PuntoGPS>();
  const lat = watch("lat");
  const tipoSel = watch("tipoRiesgoId");

  // Prellenar la ubicación con la del ciudadano cuando su perfil termine de cargar
  useEffect(() => {
    if (ciudadano && !watch("comunaId")) {
      setValue("comunaId", ciudadano.comunaId);
      setValue("barrioId", ciudadano.barrioId);
    }
  }, [ciudadano, watch, setValue]);

  const subir = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const siguiente = async () => {
    if (await trigger(CAMPOS_PASO[paso])) {
      setPaso((p) => Math.min(p + 1, PASOS.length - 1));
      subir();
    }
  };
  const atras = () => { setPaso((p) => Math.max(p - 1, 0)); subir(); };

  const onSubmit = async (data: ReporteInput) => {
    try {
      const r = await crearReporte(data, ciudadano?.id);
      setEnviado(r);
      toast("exito", "Reporte enviado", `Tu número de radicado es ${r.radicado}.`);
      reset();
      setGps(undefined);
      setPaso(0);
      subir();
    } catch (e) {
      toast("error", "No se pudo enviar el reporte", (e as Error).message);
    }
  };

  if (enviado) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-guadua" />
        <h2 className="mt-4 text-xl font-bold">Recibimos tu reporte</h2>
        <p className="mt-2 text-sm text-ink-muted">Número de radicado</p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <p className="tabular text-2xl font-bold tracking-wide text-brand">{enviado.radicado}</p>
          <CopiarRadicado radicado={enviado.radicado} />
        </div>
        <p className="mt-1 text-xs text-ink-muted">Guárdalo: con él puedes hacer seguimiento a tu reporte.</p>
        <p className="mt-4 text-sm text-ink-muted">El equipo del programa revisará la información. Puedes consultar el estado en «Mis reportes». Este reporte no es una alerta oficial.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={onVerMis}>Ver mis reportes</Button>
          <Button variant="outline" onClick={() => setEnviado(null)}>Enviar otro reporte</Button>
        </div>
      </Card>
    );
  }

  const v = getValues();

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      onKeyDown={(e) => { if (e.key === "Enter" && paso < PASOS.length - 1 && (e.target as HTMLElement).tagName !== "TEXTAREA") { e.preventDefault(); siguiente(); } }}
      noValidate
      className="space-y-5"
    >
      <div>
        <ol className="grid grid-cols-3 gap-2" aria-label="Pasos del reporte">
          {PASOS.map((p, i) => <li key={p} className={cn("h-1.5 rounded-full", i <= paso ? "bg-brand" : "bg-slate-200")} aria-current={i === paso ? "step" : undefined}><span className="sr-only">{p}</span></li>)}
        </ol>
        <p className="mt-2 text-[13px] font-semibold text-ink-muted">Paso {paso + 1} de {PASOS.length} · {PASOS[paso]}</p>
      </div>

      {paso === 0 && (
        <fieldset>
          <legend className="text-lg font-extrabold">¿Qué riesgo ves?</legend>
          {errors.tipoRiesgoId && <p className="mt-1 text-sm font-medium text-peligro">{errors.tipoRiesgoId.message}</p>}
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {cat.tiposRiesgo.filter((t) => t.activo).map((t) => {
              const Icon = ICONOS_RIESGO[t.id] ?? CircleHelp;
              return (
                <label key={t.id} className="flex cursor-pointer items-center gap-3.5 rounded-2xl border-[1.5px] border-line bg-white p-4 transition-colors hover:border-brand/40 has-[:checked]:border-2 has-[:checked]:border-brand has-[:checked]:bg-brand-soft/40">
                  <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl", tipoSel === t.id ? "bg-brand text-white" : "bg-slate-100 text-ink/70")}><Icon className="size-6" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-snug">{t.nombre}</span>
                    {t.descripcion && <span className="mt-0.5 block text-[13px] text-ink-muted">{t.descripcion}</span>}
                  </span>
                  <input type="radio" value={t.id} {...register("tipoRiesgoId")} className="size-5 shrink-0 accent-[rgb(var(--brand))]" />
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {paso === 1 && (
        <Card className="grid gap-4 rounded-2xl p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="text-lg font-extrabold sm:col-span-2">¿Dónde está y qué ves?</h2>
          <Field label="Descripción" required error={errors.descripcion?.message} className="sm:col-span-2" hint="¿Qué ves? ¿Desde cuándo? ¿Hay personas en riesgo?" htmlFor="descripcion">
            <Textarea id="descripcion" aria-invalid={!!errors.descripcion} {...register("descripcion")} />
          </Field>
          <ComunaBarrioFields register={register} watch={watch} setValue={setValue} errors={errors} />
          <Field label="Dirección o ubicación" required error={errors.direccion?.message} htmlFor="direccion">
            <Input id="direccion" placeholder="Dirección o punto de referencia" aria-invalid={!!errors.direccion} {...register("direccion")} />
          </Field>
          <div className="sm:col-span-2">
            <UbicacionGPS
              valor={gps}
              onChange={(p) => {
                setGps(p);
                setValue("lat", p?.lat);
                setValue("lng", p?.lng);
              }}
            />
          </div>
          <Field label="Fecha del reporte" required error={errors.fecha?.message} htmlFor="fecha">
            <Input id="fecha" type="date" max={todayISO()} {...register("fecha")} />
          </Field>
          <div className="sm:col-span-2">
            <ImageInput value={foto} onChange={(f) => setValue("foto", f)} label="Fotografía (opcional)" hint="Una foto ayuda al equipo a entender el riesgo. Se reduce automáticamente." />
          </div>
        </Card>
      )}

      {paso === 2 && (
        <Card className="rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Revisa y envía tu reporte</h2>
          <dl className="mt-4 divide-y divide-line text-sm">
            {[
              ["Tipo de riesgo", cat.tipoRiesgo(v.tipoRiesgoId)],
              ["Descripción", v.descripcion],
              ["Ubicación", `${v.direccion} · ${cat.barrio(v.barrioId)}, ${cat.comuna(v.comunaId)}${lat !== undefined ? " · con ubicación del celular" : ""}`],
              ["Fecha", formatDate(v.fecha)],
            ].map(([k, val]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[160px_1fr]">
                <dt className="font-semibold text-ink-muted">{k}</dt>
                <dd className="whitespace-pre-line">{val}</dd>
              </div>
            ))}
          </dl>
          {foto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={foto} alt="Fotografía adjunta" className="mt-2 max-h-48 rounded-xl border border-line object-cover" />
          )}
        </Card>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {paso > 0 ? <Button variant="outline" size="lg" onClick={atras}><ChevronLeft /> Atrás</Button> : <span />}
        {paso < PASOS.length - 1 ? (
          <Button size="lg" onClick={siguiente} className="w-full sm:w-auto">Continuar <ChevronRight /></Button>
        ) : (
          <Button type="submit" variant="secondary" size="lg" loading={isSubmitting} className="w-full sm:w-auto">Enviar reporte</Button>
        )}
      </div>
    </form>
  );
}

/** Copia el radicado al portapapeles (o abre el menú para compartir en el celular si no se puede copiar) */
function CopiarRadicado({ radicado }: { radicado: string }) {
  const { toast } = useFeedback();
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(radicado);
      setCopiado(true);
      toast("exito", "Radicado copiado", "Pégalo donde quieras guardarlo.");
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      if (navigator.share) navigator.share({ text: `Mi reporte en Cali Preparada: ${radicado}` }).catch(() => null);
      else toast("error", "No se pudo copiar", "Selecciona el número y cópialo manualmente.");
    }
  };
  return (
    <button
      type="button"
      onClick={copiar}
      className="grid size-10 place-items-center rounded-xl border border-line bg-white text-ink-muted hover:bg-fog hover:text-brand"
      aria-label={copiado ? "Radicado copiado" : "Copiar radicado"}
      title={copiado ? "Copiado" : "Copiar"}
    >
      {copiado ? <Check className="size-5 text-guadua" /> : <Copy className="size-5" />}
    </button>
  );
}

function MisReportes() {
  const { ciudadano } = useSesion();
  const cat = useCatalogos();
  const { data: reportes } = useCollection("reportes");
  const [abierto, setAbierto] = useState<string | null>(null);
  const mis = reportes.filter((r) => r.ciudadanoId === ciudadano?.id).sort((a, b) => b.radicado.localeCompare(a.radicado));
  // Estados al día, según lo que registren los funcionarios
  useEffect(() => {
    if (ciudadano) sincronizarMisReportes();
  }, [ciudadano]);

  if (!mis.length) return <Card><EmptyState icon={<FileWarning />} title="Aún no has enviado reportes" description="Cuando envíes un reporte, aquí podrás ver en qué va." /></Card>;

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
    <div className="max-w-3xl">
      <h1 className="text-2xl font-extrabold">Reportar una emergencia</h1>
      <p className="mt-1 text-sm text-ink-muted">Cuéntanos de emergencias y situaciones de riesgo en tu barrio para que el equipo del programa las revise.</p>

      <Notice tono="peligro" className="mt-5" title="¿Hay peligro inmediato?">
        {AVISO_123}{" "}
        <a href="tel:123" className="mt-2 inline-flex items-center gap-1 font-semibold underline"><Phone className="size-3.5" /> Llamar al 123</a>
      </Notice>

      <div className="mt-6 inline-flex rounded-xl bg-slate-200/60 p-1" role="tablist">
        {[["nuevo", "Nuevo reporte"], ["mis", "Mis reportes"]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("rounded-lg px-4 py-2 text-sm font-semibold", tab === id ? "bg-white text-brand shadow-card" : "text-ink-muted hover:text-ink")}>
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
