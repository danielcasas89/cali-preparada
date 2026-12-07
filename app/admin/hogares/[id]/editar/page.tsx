"use client";

import { useParams, useRouter } from "next/navigation";
import { Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { HogarForm, hogarVacio } from "@/components/forms/hogar-form";
import { ModuleGate } from "@/components/layout/access-gate";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCollection, useSesion } from "@/lib/hooks/use-data";
import { actualizarHogar } from "@/lib/services/gestion";
import type { HogarInput } from "@/lib/validations";

export default function EditarHogarPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useFeedback();
  const { puedeEditar } = useSesion();
  const { data: hogares, loading } = useCollection("hogares");
  const h = hogares.find((x) => x.id === id);

  if (loading) return null;
  if (!h) return <Card><EmptyState title="Hogar no encontrado" /></Card>;

  const values = Object.fromEntries(Object.keys(hogarVacio).map((k) => [k, h[k as keyof typeof h]])) as HogarInput;

  return (
    <ModuleGate permitido={puedeEditar("hogares")}>
      <PageHeader title={`Editar ${h.codigo}`} description={h.jefeHogar} />
      <HogarForm
        defaultValues={values}
        submitLabel="Guardar cambios"
        onCancel={() => router.push(`/admin/hogares/${h.id}`)}
        onSubmit={async (v) => {
          try {
            await actualizarHogar(h.id, v);
            toast("exito", "Cambios guardados", `Se actualizó el hogar ${h.codigo}.`);
            router.push(`/admin/hogares/${h.id}`);
          } catch (e) {
            toast("error", "No se pudo guardar", (e as Error).message);
          }
        }}
      />
    </ModuleGate>
  );
}
