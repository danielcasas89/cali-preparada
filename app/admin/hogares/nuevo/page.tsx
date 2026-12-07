"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/primitives";
import { HogarForm, hogarVacio } from "@/components/forms/hogar-form";
import { ModuleGate } from "@/components/layout/access-gate";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useSesion } from "@/lib/hooks/use-data";
import { crearHogar } from "@/lib/services/gestion";

export default function NuevoHogarPage() {
  const router = useRouter();
  const { toast } = useFeedback();
  const { puedeEditar, usuario } = useSesion();

  return (
    <ModuleGate permitido={puedeEditar("hogares")}>
      <PageHeader title="Nuevo hogar" description="Digitalización de una encuesta de caracterización." />
      <HogarForm
        defaultValues={{ ...hogarVacio, encuestador: usuario?.nombre ?? "" }}
        submitLabel="Guardar hogar"
        onCancel={() => router.push("/admin/hogares")}
        onSubmit={async (v) => {
          try {
            const h = await crearHogar(v);
            toast("exito", "Hogar registrado", `Se creó el registro ${h.codigo}.`);
            router.push(`/admin/hogares/${h.id}`);
          } catch (e) {
            toast("error", "No se pudo guardar", (e as Error).message);
          }
        }}
      />
    </ModuleGate>
  );
}
