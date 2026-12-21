"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, CircleCheck, ClipboardList, Phone } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useSesion } from "@/lib/hooks/use-data";
import { aplica, PASOS_ENCUESTA, type Pregunta, type Respuesta, type Respuestas } from "@/lib/data/encuesta";
import { cn } from "@/lib/utils";

interface Autorizaciones { datos: boolean; sensibles: boolean; contacto: boolean }
interface Encuesta { respuestas: Respuestas; autorizaciones: Autorizaciones; paso: number; completa: boolean }

const TOTAL = PASOS_ENCUESTA.length;
const claveLocal = (id: string) => `cp_encuesta_${id}`;

/** Lee la encuesta guardada. Sin base de datos (demo), usa este navegador. */
async function cargar(id: string): Promise<Encuesta | null> {
  const r = await fetch("/api/ciudadanos/encuesta", { cache: "no-store" });
  if (r.status === 503) {
    try { return JSON.parse(localStorage.getItem(claveLocal(id)) ?? "null"); } catch { return null; }
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "No pudimos cargar la encuesta.");
  return d.encuesta;
}

async function guardar(id: string, e: Encuesta): Promise<void> {
  const r = await fetch("/api/ciudadanos/encuesta", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e) });
  if (r.status === 503) {
    try { localStorage.setItem(claveLocal(id), JSON.stringify(e)); } catch { /* sin almacenamiento */ }
    return;
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "No pudimos guardar. Intenta de nuevo.");
}

export default function EncuestaPage() {
  const { ciudadano, cargando } = useSesion();
  const { toast } = useFeedback();
  const [listo, setListo] = useState(false);
  const [paso, setPaso] = useState(0);
  const [r, setR] = useState<Respuestas>({});
  const [ok, setOk] = useState<Autorizaciones>({ datos: false, sensibles: false, contacto: false });
  const [completa, setCompleta] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!ciudadano) return;
    cargar(ciudadano.id)
      .then((e) => {
        if (e) {
          setR(e.respuestas ?? {});
          setOk(e.autorizaciones);
          setPaso(Math.min(e.paso, TOTAL));
          setCompleta(e.completa);
        } else if (ciudadano.direccion) setR({ direccion_sismo: ciudadano.direccion });
      })
      .catch((err) => toast("error", "No se pudo cargar", (err as Error).message))
      .finally(() => setListo(true));
  }, [ciudadano, toast]);

  if (cargando) return null;
  if (!ciudadano) {
    return (
      <Card className="max-w-xl rounded-3xl p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><ClipboardList className="size-6" /></span>
        <h1 className="mt-4 text-2xl font-extrabold">Encuesta del programa</h1>
        <p className="mt-2 text-[15px] text-ink-muted">Ingresa o crea tu cuenta para responderla.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/portal-ciudadano/ingresar" className={buttonVariants()}>Ingresar</Link>
          <Link href="/portal-ciudadano/registro" className={buttonVariants({ variant: "outline" })}>Crear cuenta</Link>
        </div>
      </Card>
    );
  }
  if (!listo) return null;

  const ir = async (siguiente: number, enviar = false) => {
    setGuardando(true);
    try {
      await guardar(ciudadano.id, { respuestas: r, autorizaciones: ok, paso: siguiente, completa: enviar });
      if (enviar) setCompleta(true);
      setPaso(siguiente);
      window.scrollTo({ top: 0 });
    } catch (err) {
      toast("error", "No se pudo guardar", (err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const guardarYSalir = async () => {
    setGuardando(true);
    try {
      await guardar(ciudadano.id, { respuestas: r, autorizaciones: ok, paso, completa: false });
      toast("exito", "Guardamos tu avance", "Puedes seguir cuando quieras.");
    } catch (err) {
      toast("error", "No se pudo guardar", (err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  if (completa) return <Gracias />;

  if (paso === 0) {
    return (
      <div className="max-w-3xl">
        <Card className="rounded-3xl p-6 sm:p-8">
          <span className="text-xs font-extrabold tracking-wider text-brand">ENCUESTA DEL PROGRAMA · UNOS 10 MINUTOS</span>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">¿Cómo está tu hogar después del sismo?</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
            Queremos conocer cómo están hoy los hogares afectados por el sismo del 10 de agosto y qué tan preparados están para una próxima emergencia.
            Son {TOTAL} pasos cortos y puedes guardar y seguir después.
          </p>
          <p className="mt-4 rounded-xl bg-oro-soft px-4 py-3 text-[13px] leading-relaxed text-ink">
            Esta encuesta <b>no</b> es el RUFE ni lo reemplaza, no es una nueva inscripción en el RUD, no es una evaluación técnica de tu vivienda y no da acceso a ayudas o subsidios.
          </p>
          <div className="mt-5 space-y-3">
            <Casilla on={ok.datos} onClick={() => setOk({ ...ok, datos: !ok.datos })} titulo="Acepto responder y autorizo el tratamiento de mis datos personales" detalle="Obligatorio para hacer la encuesta." />
            <Casilla on={ok.sensibles} onClick={() => setOk({ ...ok, sensibles: !ok.sensibles })} titulo="Autorizo el tratamiento de mis datos sensibles" detalle="Opcional: identidad de género, discapacidad, grupo étnico y cómo te sientes. Si no autorizas, esas preguntas no aparecen." />
            <Casilla on={ok.contacto} onClick={() => setOk({ ...ok, contacto: !ok.contacto })} titulo="Autorizo que me contacten para ofrecerme atención" detalle="Opcional." />
          </div>
          <p className="mt-4 text-xs text-ink-muted">
            Responder es voluntario: puedes saltar preguntas o terminar cuando quieras. Tus datos se protegen según la Ley 1581 de 2012.{" "}
            <Link href="/portal-ciudadano/privacidad" className="font-semibold text-brand underline-offset-2 hover:underline">Política de datos</Link>
          </p>
          <Button className="mt-5 h-12 w-full text-base" disabled={!ok.datos} loading={guardando} onClick={() => ir(1)}>Empezar la encuesta</Button>
        </Card>
      </div>
    );
  }

  const actual = PASOS_ENCUESTA[paso - 1];
  const preguntas = actual.preguntas.filter((p) => aplica(p, r, ok.sensibles));
  const responder = (id: string, v: Respuesta | undefined) => {
    const nuevo = { ...r };
    if (v === undefined || (Array.isArray(v) && !v.length)) delete nuevo[id];
    else nuevo[id] = v;
    setR(nuevo);
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-baseline justify-between gap-3 text-[13px] text-ink-muted">
        <span className="font-bold">Paso {paso} de {TOTAL}</span>
        <span>{paso < TOTAL ? `Sigue: ${PASOS_ENCUESTA[paso].titulo}` : "Último paso"}</span>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden>
        {PASOS_ENCUESTA.map((_, i) => <span key={i} className={cn("h-1.5 rounded-full", i < paso ? "bg-brand" : "bg-line")} />)}
      </div>
      <h1 className="mt-5 text-2xl font-extrabold">{actual.titulo}</h1>
      <p className="mt-1 text-sm text-ink-muted">{actual.ayuda}</p>

      <div className="mt-5 space-y-3.5">
        {preguntas.map((p) => <PreguntaCard key={p.id} p={p} valor={r[p.id]} onChange={(v) => responder(p.id, v)} />)}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" className="h-12" disabled={guardando} onClick={() => ir(paso - 1)}>Atrás</Button>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={guardarYSalir} disabled={guardando} className="text-sm font-semibold text-brand underline-offset-2 hover:underline disabled:opacity-50">Guardar y seguir después</button>
          <Button className="h-12 px-6" loading={guardando} onClick={() => ir(paso === TOTAL ? TOTAL : paso + 1, paso === TOTAL)}>
            {paso === TOTAL ? "Enviar encuesta" : "Siguiente"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Casilla({ on, onClick, titulo, detalle }: { on: boolean; onClick: () => void; titulo: string; detalle: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={onClick}
      className={cn("flex w-full items-start gap-3 rounded-2xl border-[1.5px] p-4 text-left transition-colors", on ? "border-brand bg-brand-soft/50" : "border-line bg-white hover:border-brand/40")}>
      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2", on ? "border-brand bg-brand text-white" : "border-ink-muted/50")}>{on && <Check className="size-3.5" strokeWidth={3} />}</span>
      <span>
        <span className="block text-sm font-bold">{titulo}</span>
        <span className="mt-0.5 block text-[13px] text-ink-muted">{detalle}</span>
      </span>
    </button>
  );
}

function PreguntaCard({ p, valor, onChange }: { p: Pregunta; valor: Respuesta | undefined; onChange: (v: Respuesta | undefined) => void }) {
  const nota = p.nota ?? (p.tipo === "varias" && !p.max ? "Puedes elegir varias." : "");
  const lista = Array.isArray(valor) ? valor : [];
  const nums = valor && typeof valor === "object" && !Array.isArray(valor) ? valor : {};

  const elegir = (o: string) => {
    if (p.tipo === "una") return onChange(valor === o ? undefined : o);
    if (lista.includes(o)) return onChange(lista.filter((x) => x !== o));
    if (o === p.exclusiva) return onChange([o]);
    const sin = lista.filter((x) => x !== p.exclusiva);
    if (p.max && sin.length >= p.max) return;
    onChange([...sin, o]);
  };

  return (
    <section className={cn("rounded-2xl border p-4 sm:p-5", p.sensible ? "border-oro/40 bg-oro-soft/40" : "border-line bg-white")}>
      {p.encabezado && <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-alerta">{p.encabezado}</div>}
      <h2 className="text-base font-bold leading-snug">{p.texto}</h2>
      {nota && <p className="mt-0.5 text-[13px] text-ink-muted">{nota}</p>}

      {(p.tipo === "una" || p.tipo === "varias") && (
        <div className="mt-3 flex flex-wrap gap-2">
          {p.opciones!.map((o) => {
            const on = p.tipo === "una" ? valor === o : lista.includes(o);
            return (
              <button key={o} type="button" aria-pressed={on} onClick={() => elegir(o)}
                className={cn("min-h-11 rounded-xl border-[1.5px] px-3.5 py-2 text-left text-sm transition-colors", on ? "border-brand bg-brand-soft font-bold text-brand" : "border-line bg-white font-semibold text-ink hover:border-brand/40")}>
                {o}
              </button>
            );
          })}
        </div>
      )}

      {p.tipo === "numeros" && (
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {p.campos!.map((c) => (
            <label key={c.id} className="flex flex-col gap-1.5 text-[13px] font-semibold text-ink-muted">
              {c.texto}
              <input type="number" inputMode="numeric" min={0} max={120} placeholder="0" value={nums[c.id] ?? ""}
                onChange={(e) => {
                  const n = e.target.value === "" ? undefined : Math.max(0, Math.min(120, Math.trunc(Number(e.target.value))));
                  const nuevo = { ...nums } as Record<string, number>;
                  if (n === undefined || Number.isNaN(n)) delete nuevo[c.id];
                  else nuevo[c.id] = n;
                  onChange(Object.keys(nuevo).length ? nuevo : undefined);
                }}
                className="h-11 rounded-xl border border-line bg-white px-3 text-base font-semibold text-ink outline-none focus:border-brand" />
            </label>
          ))}
        </div>
      )}

      {p.tipo === "texto" && (
        <input value={typeof valor === "string" ? valor : ""} maxLength={200} onChange={(e) => onChange(e.target.value || undefined)}
          className="mt-3 h-11 w-full rounded-xl border border-line bg-white px-3 text-[15px] outline-none focus:border-brand" />
      )}
    </section>
  );
}

function Gracias() {
  return (
    <Card className="max-w-2xl rounded-3xl p-6 text-center sm:p-10">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-guadua-soft text-guadua"><CircleCheck className="size-8" /></span>
      <h1 className="mt-4 text-2xl font-extrabold">¡Gracias por responder!</h1>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink-muted">Tus respuestas ayudan a planear talleres, kits y visitas en tu comuna.</p>
      <div className="mx-auto mt-5 max-w-md rounded-2xl bg-brand-soft p-4 text-left text-sm leading-relaxed">
        <b>¿Necesitas hablar con alguien?</b> La Línea 106 te escucha gratis, las 24 horas. También puedes pedir orientación psicosocial al programa.
        <a href="tel:106" className="mt-2 flex items-center gap-1.5 font-bold text-brand"><Phone className="size-4" /> Llamar a la Línea 106</a>
      </div>
      <Link href="/portal-ciudadano" className={cn(buttonVariants(), "mt-6")}>Volver a mi inicio</Link>
    </Card>
  );
}
