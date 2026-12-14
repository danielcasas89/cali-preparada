"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { BookOpen, ChevronRight, Download, Search } from "lucide-react";
import { Card, EmptyState, Input } from "@/components/ui/primitives";
import { AvisoRumores } from "@/components/portal/campana";
import { useCollection } from "@/lib/hooks/use-data";
import { MOMENTOS, momentoDeCategoria, type MomentoId } from "@/lib/data/constants";
import { cn, normalize } from "@/lib/utils";

/** Color de cada momento: el mismo de las tarjetas Antes, Durante y Después del inicio */
const TONO: Record<MomentoId, { barra: string; ficha: string }> = {
  riesgo: { barra: "bg-ink-muted", ficha: "bg-[#EEF1F4] text-ink-muted" },
  antes: { barra: "bg-brand", ficha: "bg-brand-soft text-brand" },
  durante: { barra: "bg-peligro", ficha: "bg-peligro-soft text-peligro" },
  despues: { barra: "bg-guadua", ficha: "bg-guadua-soft text-guadua-dark" },
  mitos: { barra: "bg-oro", ficha: "bg-oro-soft text-[#8A5200]" },
};

const minutosLectura = (texto: string) => Math.max(1, Math.ceil(texto.split(/\s+/).length / 120));

export default function AprendePage() {
  return (
    <Suspense fallback={null}>
      <Aprende />
    </Suspense>
  );
}

function Aprende() {
  const param = useSearchParams().get("momento");
  const desdeEnlace = MOMENTOS.some((m) => m.id === param) ? (param as MomentoId) : "todas";
  const { data: contenidos } = useCollection("contenidos");
  const [momento, setMomento] = useState<MomentoId | "todas">(desdeEnlace);
  // Si se llega desde un enlace con ?momento= (por ejemplo «Mitos y verdades» del menú), se aplica ese filtro
  useEffect(() => setMomento(desdeEnlace), [desdeEnlace]);
  const [q, setQ] = useState("");

  const grupos = useMemo(() => {
    const lista = contenidos.filter((c) => c.publicado && (!q || normalize(`${c.titulo} ${c.descripcion} ${c.cuerpo}`).includes(normalize(q))));
    // Dentro de cada momento, en el orden de sus categorías (de lo general a lo particular)
    const orden = (m: (typeof MOMENTOS)[number], categoriaId: string) => {
      const i = m.categorias.indexOf(categoriaId);
      return i === -1 ? m.categorias.length : i;
    };
    return MOMENTOS.filter((m) => momento === "todas" || m.id === momento)
      .map((m) => ({
        ...m,
        items: lista.filter((c) => momentoDeCategoria(c.categoriaId) === m.id).sort((a, b) => orden(m, a.categoriaId) - orden(m, b.categoriaId)),
      }))
      .filter((g) => g.items.length > 0);
  }, [contenidos, momento, q]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold sm:text-[28px]">Aprende a prepararte</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-muted sm:text-[15px]">Guías cortas para antes, durante y después de un sismo, con información de la Secretaría de Gestión del Riesgo.</p>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: maleta, gas, réplicas…" className="h-11 pl-9" aria-label="Buscar contenidos" />
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="tablist" aria-label="Momentos">
          {[{ id: "todas" as const, nombre: "Todas" }, ...MOMENTOS].map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={momento === m.id}
              onClick={() => setMomento(m.id)}
              className={cn(
                "h-10 shrink-0 rounded-full border px-4 text-[13px] transition-colors",
                momento === m.id ? "border-brand bg-brand font-bold text-white" : "border-line bg-white font-semibold text-ink/80 hover:text-ink",
              )}
            >
              {m.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_280px] lg:items-start">
        <div className="space-y-8">
          {grupos.length === 0 && (
            <Card>
              <EmptyState icon={<BookOpen />} title="No encontramos contenidos" description="Prueba con otra palabra o elige otro momento." />
            </Card>
          )}
          {grupos.map((g) => (
            <section key={g.id}>
              <div className="flex items-center gap-2.5">
                <span className={cn("h-[22px] w-1.5 rounded-full", TONO[g.id].barra)} aria-hidden />
                <h2 className="text-lg font-extrabold sm:text-xl">{g.nombre}</h2>
                <span className="text-[13px] text-ink-muted">{g.detalle}</span>
              </div>
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white sm:grid sm:grid-cols-2 sm:gap-3.5 sm:overflow-visible sm:border-0 sm:bg-transparent xl:grid-cols-3">
                {g.items.map((c, i) => (
                  <Link
                    key={c.id}
                    href={`/portal-ciudadano/aprende/${c.id}`}
                    className="flex items-center gap-3 border-b border-line px-3.5 py-3 last:border-b-0 sm:flex-col sm:items-stretch sm:gap-0 sm:rounded-2xl sm:border sm:bg-white sm:p-[18px] sm:transition-colors sm:last:border-b sm:hover:border-brand/30"
                  >
                    <span className="flex items-center justify-between">
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-[10px] text-sm font-extrabold", TONO[g.id].ficha)}>{i + 1}</span>
                      <span className="hidden text-xs font-semibold text-ink-muted sm:inline">{minutosLectura(c.cuerpo)} min</span>
                    </span>
                    <span className="min-w-0 flex-1 sm:mt-3">
                      <span className="block text-sm font-bold leading-snug sm:text-[15px] sm:font-extrabold">{c.titulo}</span>
                      <span className="mt-0.5 line-clamp-1 block text-xs text-ink-muted sm:mt-1.5 sm:line-clamp-none sm:text-[13px] sm:leading-relaxed">{c.descripcion}</span>
                    </span>
                    <span className="flex items-center gap-2 sm:mt-3">
                      {c.descargable && (
                        <span className="hidden items-center gap-1 text-xs text-ink-muted sm:inline-flex">
                          <Download className="size-3.5" /> Descargable
                        </span>
                      )}
                      <span className="text-[11px] font-semibold text-ink-muted sm:hidden">{minutosLectura(c.cuerpo)} min</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="space-y-4">
          <Link href="/portal-ciudadano/plan" className="flex items-center gap-3 rounded-2xl bg-brand p-4 text-white transition-colors hover:bg-brand-deep lg:block lg:p-5">
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#F2B233]">Empieza por aquí</span>
              <span className="mt-1 block text-[15px] font-extrabold lg:text-[17px]">Prepara tu hogar en 3 pasos</span>
              <ol className="mt-3 hidden list-decimal space-y-1 pl-5 text-sm lg:block">
                <li>Asegura tu vivienda</li>
                <li>Acuerda el plan familiar</li>
                <li>Alista la maleta</li>
              </ol>
              <span className="mt-4 hidden h-11 items-center justify-center rounded-xl bg-white text-sm font-bold text-brand lg:flex">Empezar mi plan</span>
            </span>
            <ChevronRight className="size-5 shrink-0 lg:hidden" />
          </Link>
          <Card className="rounded-2xl p-5 text-[13px] leading-relaxed">
            <h2 className="text-[15px] font-extrabold">Infórmate solo en canales oficiales</h2>
            <ul className="mt-2 space-y-1 text-ink/85">
              <li>Servicio Geológico Colombiano · <a href="https://www.sgc.gov.co" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">sgc.gov.co</a></li>
              <li>UNGRD · <a href="https://portal.gestiondelriesgo.gov.co" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">gestiondelriesgo.gov.co</a></li>
              <li>Alcaldía de Cali · <a href="https://www.cali.gov.co" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">cali.gov.co</a></li>
            </ul>
            <AvisoRumores className="mt-3" />
          </Card>
        </aside>
      </div>
    </div>
  );
}
