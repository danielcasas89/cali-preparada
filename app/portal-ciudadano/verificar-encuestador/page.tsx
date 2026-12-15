"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/primitives";

type Resultado = { encontrado: true; nombre: string; rol: string; ultimos: string; foto?: string } | { encontrado: false };

export default function VerificarEncuestadorPage() {
  const [cc, setCc] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const verificar = async (e: React.FormEvent) => {
    e.preventDefault();
    const cedula = cc.replace(/\D/g, "");
    if (cedula.length < 5) return setError("Escribe la cédula completa, solo números.");
    setError("");
    setResultado(null);
    setBuscando(true);
    try {
      const r = await fetch(`/api/publico/encuestador?cc=${cedula}`, { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) setError(d.error ?? "No pudimos verificar en este momento. Intenta de nuevo.");
      else setResultado(d as Resultado);
    } catch {
      setError("Revisa tu conexión e intenta de nuevo.");
    } finally {
      setBuscando(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3.5">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand sm:size-[52px]"><ShieldCheck className="size-7" /></span>
        <div>
          <h1 className="text-2xl font-extrabold sm:text-[28px]">Verifica a tu encuestador</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted sm:text-[15px]">¿Te llamaron o te visitaron para una encuesta de Cali Preparada? Confirma aquí que la persona hace parte del equipo autorizado.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <div className="space-y-5">
          <form onSubmit={verificar} noValidate className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <label htmlFor="cc" className="block text-[15px] font-bold">Número de cédula del encuestador</label>
            <p className="mt-1 text-[13px] text-ink-muted">Pídele a la persona su número de cédula y escríbelo sin puntos.</p>
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <Input id="cc" inputMode="numeric" autoComplete="off" maxLength={15} value={cc} onChange={(e) => setCc(e.target.value)} placeholder="Ej.: 1234567890" className="h-[52px] text-lg font-semibold tracking-wide" aria-invalid={!!error} />
              <Button type="submit" size="lg" loading={buscando} className="h-[52px] px-7">Verificar</Button>
            </div>
            {error && <p className="mt-2 text-sm font-medium text-peligro" role="alert">{error}</p>}
          </form>

          <div aria-live="polite">
            {resultado?.encontrado && (
              <section className="overflow-hidden rounded-2xl border-2 border-guadua bg-white">
                <p className="flex items-center gap-2.5 bg-guadua-soft px-5 py-3 text-[15px] font-extrabold text-guadua-dark">
                  <CircleCheck className="size-5" /> Sí, hace parte del equipo de Cali Preparada
                </p>
                <div className="flex flex-col items-center gap-5 p-5 text-center sm:flex-row sm:p-6 sm:text-left">
                  {resultado.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={resultado.foto} alt={`Foto de ${resultado.nombre}`} className="size-32 shrink-0 rounded-full border-4 border-brand-soft object-cover" />
                  ) : (
                    <span className="grid size-32 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"><UserRound className="size-14" /></span>
                  )}
                  <div className="min-w-0">
                    <p className="text-xl font-extrabold sm:text-[22px]">{resultado.nombre}</p>
                    <span className="mt-2 inline-block rounded-full bg-[#F2B233] px-3 py-1 text-[13px] font-extrabold uppercase">{resultado.rol}</span>
                    <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2.5 text-left text-sm">
                      <div><dt className="text-xs text-ink-muted">Cédula</dt><dd className="font-bold">Termina en {resultado.ultimos}</dd></div>
                      <div><dt className="text-xs text-ink-muted">Estado</dt><dd className="font-bold text-guadua-dark">Activo en el proyecto</dd></div>
                      <div><dt className="text-xs text-ink-muted">Proyecto</dt><dd className="font-bold">Cali Preparada</dd></div>
                      <div><dt className="text-xs text-ink-muted">Entidad</dt><dd className="font-bold">Secretaría de Gestión del Riesgo</dd></div>
                    </dl>
                  </div>
                </div>
                <p className="border-t border-line px-5 py-3.5 text-[13px] text-ink/85">
                  Revisa que el nombre coincida con el que te dio la persona. Aun así, <b>nunca</b> entregues contraseñas, códigos ni datos bancarios.
                </p>
              </section>
            )}

            {resultado && !resultado.encontrado && (
              <section className="overflow-hidden rounded-2xl border-2 border-peligro bg-white">
                <p className="flex items-center gap-2.5 bg-peligro-soft px-5 py-3 text-[15px] font-extrabold text-[#A3160F]">
                  <CircleAlert className="size-5" /> No encontramos un encuestador con esa cédula
                </p>
                <div className="px-5 py-4 text-sm leading-relaxed text-ink/85">
                  <p>Revisa que hayas escrito bien el número. Si es correcto:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li><b>No respondas la encuesta ni entregues datos personales.</b></li>
                    <li>Termina la llamada con amabilidad.</li>
                    <li>Si crees que es un intento de estafa, repórtalo a la Policía en la línea 123.</li>
                  </ul>
                </div>
              </section>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-brand p-5 text-white">
            <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#F2B233]">Así es una encuesta real</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
              <li>El encuestador se presenta con su nombre y te dice su cédula.</li>
              <li>Pregunta sobre tu hogar y cómo te preparas ante un sismo.</li>
              <li>Es gratis y voluntaria. Puedes no responder.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-[15px] font-extrabold text-[#A3160F]">Un encuestador nunca te pide</p>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-ink/85">
              <li>Dinero, pagos o recargas</li>
              <li>Contraseñas o códigos que te llegan por mensaje</li>
              <li>Números de tarjetas o cuentas bancarias</li>
              <li>Que instales aplicaciones o abras enlaces</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
