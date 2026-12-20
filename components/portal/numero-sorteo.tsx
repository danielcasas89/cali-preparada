import { Ticket } from "lucide-react";
import { BotonCopiar } from "@/components/ui/boton-copiar";
import { SORTEO } from "@/lib/data/constants";
import { formatDate } from "@/lib/utils";

/** Número del sorteo del ciudadano, con botón para copiarlo */
export function NumeroSorteo({ numero }: { numero?: string }) {
  return (
    <section className="flex items-center gap-4 rounded-3xl border-2 border-[#F2B233] bg-[#FFF8E6] p-5 sm:p-6" aria-label="Tu número para el sorteo">
      <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-[#F2B233] text-ink sm:grid"><Ticket className="size-6" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#7A5600]">Tu número para el sorteo</p>
        {numero ? (
          <p className="mt-0.5 text-[13px] text-ink/80">
            Juega con la {SORTEO.loteria} · {SORTEO.fecha ? formatDate(SORTEO.fecha) : "fecha por confirmar"}
          </p>
        ) : (
          <p className="mt-0.5 text-[13px] text-ink/80">Estamos asignando tu número. Vuelve a abrir esta página en un momento.</p>
        )}
      </div>
      {numero && (
        <div className="flex items-center gap-2">
          <span className="font-campana text-4xl font-bold tracking-[0.12em] text-brand sm:text-5xl">{numero}</span>
          <BotonCopiar texto={numero} compartir={`Mi número de Cali Preparada para el sorteo con la ${SORTEO.loteria}: ${numero}`} etiqueta="Copiar número" />
        </div>
      )}
    </section>
  );
}
