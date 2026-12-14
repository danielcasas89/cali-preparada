import { TriangleAlert } from "lucide-react";
import { LINEAS_EMERGENCIA } from "@/lib/data/constants";
import { cn } from "@/lib/utils";

/** Silueta de Cali (cerro, torre, edificios), sol y línea sísmica, tomada de las piezas de la campaña */
export function SkylineCali({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1100 120" preserveAspectRatio="xMidYMax slice" className={cn("pointer-events-none", className)} aria-hidden>
      <circle cx="930" cy="46" r="30" fill="#F2B233" opacity="0.9" />
      <path d="M0 90 C 120 50 230 52 330 80 C 420 104 480 80 560 92 L 560 120 L 0 120 Z" fill="#fff" opacity="0.08" />
      <g fill="#fff" opacity="0.12">
        <rect x="560" y="70" width="40" height="50" />
        <rect x="606" y="52" width="34" height="68" />
        <path d="M660 120 V 70 L 676 38 L 692 70 V 120 Z" />
        <rect x="700" y="60" width="38" height="60" />
        <rect x="744" y="80" width="46" height="40" />
        <rect x="796" y="44" width="34" height="76" />
        <rect x="836" y="72" width="52" height="48" />
        <rect x="894" y="62" width="38" height="58" />
        <rect x="938" y="78" width="48" height="42" />
        <rect x="992" y="56" width="40" height="64" />
        <rect x="1038" y="74" width="62" height="46" />
      </g>
      <path d="M0 116 L 380 116 l 10 -16 l 9 26 l 10 -34 l 10 38 l 9 -14 L 1100 116" stroke="#F2B233" strokeWidth="3" fill="none" />
    </svg>
  );
}

const PASOS = [
  { titulo: "Agáchate", texto: "Baja al piso antes de que el movimiento te tumbe." },
  { titulo: "Cúbrete", texto: "Bajo una mesa firme. Protege cabeza y cuello." },
  { titulo: "Sujétate", texto: "Quédate ahí hasta que deje de temblar." },
];

/** Los tres pasos del afiche: versión completa (portada) o compacta (celular) */
export function TresPasos({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-white p-4 text-ink sm:p-5", className)}>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-peligro sm:text-xs">Si empieza a temblar</p>
      <ol className="mt-3 grid grid-cols-3 gap-2 text-center sm:grid-cols-1 sm:gap-3 sm:text-left">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#F2B233] text-sm font-extrabold text-ink sm:size-9">{i + 1}</span>
            <span>
              <span className="block text-[13px] font-extrabold sm:text-[17px]">{p.titulo}</span>
              <span className="hidden text-[13px] text-ink-muted sm:block">{p.texto}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Franja con las cinco líneas de emergencia; solo el 123 va en rojo */
export function LineasEmergencia({ className }: { className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-white p-4 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:px-5", className)}>
      <h2 className="text-[15px] font-extrabold sm:flex-1">Líneas de emergencia en Cali</h2>
      <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {LINEAS_EMERGENCIA.map((l) => (
          <a
            key={l.numero}
            href={`tel:${l.numero}`}
            className={cn(
              "flex shrink-0 items-baseline gap-1.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-colors",
              l.numero === "123" ? "bg-peligro-soft text-[#A3160F] hover:bg-peligro/15" : "bg-brand-soft text-brand hover:bg-brand/15",
            )}
          >
            <span className="tabular text-lg font-extrabold">{l.numero}</span>
            {l.nombre}
          </a>
        ))}
      </div>
    </section>
  );
}

/** Aviso contra rumores y trámites falsos */
export function AvisoRumores({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-2.5 rounded-xl bg-[#FFF6DC] px-3.5 py-3 text-[13px] leading-relaxed text-[#5C4300]", className)}>
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-[#8A6400]" />
      <span>
        El RUFE y las ayudas <b>no</b> se tramitan por enlaces ni códigos QR. Si un mensaje anuncia la fecha o la hora de un sismo, es falso.
      </span>
    </p>
  );
}
