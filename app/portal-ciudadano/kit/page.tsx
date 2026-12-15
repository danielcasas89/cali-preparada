"use client";

import { Bell, Check, ClipboardCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Notice, Progress } from "@/components/ui/primitives";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import { actualizarChecklist } from "@/lib/services/ciudadania";
import { avanceKit, DIAS_REVISION_KIT, estadoRevisionKit } from "@/lib/services/portal-helpers";
import { KIT_ITEMS } from "@/lib/data/constants";
import { cn, formatDate } from "@/lib/utils";
import { PreparateTabs } from "@/components/layout/preparate-tabs";

export default function KitPage() {
  const { ciudadano } = useSesion();
  const { data: checklists, loading } = useCollection("checklists");
  const { toast } = useFeedback();
  if (!ciudadano || loading) return null;

  const checklist = checklists.find((c) => c.id === ciudadano.id);
  const items = checklist?.items ?? {};
  const avance = avanceKit(checklist);
  const disponibles = KIT_ITEMS.filter((i) => items[i.id]).length;
  const revision = estadoRevisionKit(checklist);

  const fallo = (e: unknown) => toast("error", "No se pudo guardar", (e as Error).message);
  const toggle = (id: string) => actualizarChecklist(ciudadano.id, { ...items, [id]: !items[id] }).catch(fallo);
  const marcarRevision = async () => {
    try {
      await actualizarChecklist(ciudadano.id, items, true);
      toast("exito", "Revisión registrada", `Te recordaremos revisar tu kit en ${DIAS_REVISION_KIT} días.`);
    } catch (e) {
      fallo(e);
    }
  };

  return (
    <div className="space-y-6">
    <PreparateTabs />
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">Mi kit de emergencia</h1>
        <p className="mt-1 text-sm text-ink-muted">Marca lo que ya tienes en tu maleta y mira qué te falta.</p>

        <Notice className="mt-5">
          Esta es una lista de verificación para tu hogar. El kit físico que entrega el programa a hogares priorizados es un proceso independiente y no se solicita desde aquí.
        </Notice>

        <Card className="mt-5 divide-y divide-line">
          {KIT_ITEMS.map((item) => {
            const ok = !!items[item.id];
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                aria-pressed={ok}
                className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-fog/70 sm:px-5"
              >
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg border-2 transition-colors", ok ? "border-guadua bg-guadua text-white" : "border-line bg-white")}>
                  {ok && <Check className="size-4" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[15px] font-medium", ok && "text-ink")}>{item.nombre}</span>
                  <span className="block text-xs text-ink-muted">{item.detalle}</span>
                </span>
                <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", ok ? "bg-guadua-soft text-guadua-dark" : "bg-alerta-soft text-alerta")}>
                  {ok ? "Disponible" : "Pendiente"}
                </span>
              </button>
            );
          })}
        </Card>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Card className="p-5">
          <p className="text-sm text-ink-muted">Preparación del kit</p>
          <p className="tabular mt-1 text-3xl font-bold">{avance}%</p>
          <Progress className="mt-3" value={avance} tono="guadua" label="Preparación del kit" />
          <p className="mt-3 text-sm text-ink-muted">
            {disponibles} de {KIT_ITEMS.length} elementos disponibles. {KIT_ITEMS.length - disponibles > 0 ? `Te faltan ${KIT_ITEMS.length - disponibles}.` : "¡Tu kit está completo!"}
          </p>
        </Card>
        <Card className={cn("p-5", revision.vencida && "border-amber-200 bg-alerta-soft/50")}>
          <div className="flex items-center gap-2 font-semibold">
            <Bell className={cn("size-4", revision.vencida ? "text-alerta" : "text-guadua")} /> Recordatorio de revisión
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            {checklist?.ultimaRevision
              ? <>Última revisión: {formatDate(checklist.ultimaRevision)}. {revision.vencida ? "Es momento de revisar fechas de vencimiento del agua, alimentos y medicamentos." : `Próxima revisión sugerida en ${revision.proxima} días.`}</>
              : "Aún no has registrado una revisión completa."}
          </p>
          <Button variant="outline" className="mt-4 w-full" onClick={marcarRevision}>
            <ClipboardCheck /> Registrar revisión de hoy
          </Button>
        </Card>
        <p className="flex gap-2 px-1 text-xs text-ink-faint">
          <Info className="size-3.5 shrink-0" /> Los recordatorios se muestran dentro de la plataforma.
        </p>
      </aside>
    </div>
    </div>
  );
}
