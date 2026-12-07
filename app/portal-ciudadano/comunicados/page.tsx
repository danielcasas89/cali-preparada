"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { Badge, Card, EmptyState, Notice } from "@/components/ui/primitives";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { comunicadosVisibles } from "@/lib/services/portal-helpers";
import { AVISO_COMUNICADOS, CATEGORIAS_COMUNICADO } from "@/lib/data/constants";
import { cn, formatDate } from "@/lib/utils";

export default function ComunicadosPage() {
  const { ciudadano } = useSesion();
  const cat = useCatalogos();
  const { data: comunicados } = useCollection("comunicados");
  const [filtro, setFiltro] = useState("todas");
  const lista = comunicadosVisibles(comunicados, ciudadano?.comunaId).filter((c) => filtro === "todas" || c.categoria === filtro);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Mensajes y comunicados</h1>
      <p className="mt-1 text-sm text-ink-muted">Información de prevención, campañas y mensajes para su comuna.</p>
      <Notice tono="alerta" className="mt-5">{AVISO_COMUNICADOS}</Notice>

      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1">
        {[{ id: "todas", nombre: "Todos" }, ...CATEGORIAS_COMUNICADO].map((c) => (
          <button key={c.id} onClick={() => setFiltro(c.id)} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium", filtro === c.id ? "border-brand bg-brand text-white" : "border-line bg-white text-ink-muted")}>
            {c.nombre}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {lista.length === 0 && <Card><EmptyState icon={<Megaphone />} title="No hay comunicados en esta categoría" /></Card>}
        {lista.map((c) => (
          <Card key={c.id} className="p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <time dateTime={c.fechaPublicacion}>{formatDate(c.fechaPublicacion)}</time>
              <Badge tono="brand">{CATEGORIAS_COMUNICADO.find((x) => x.id === c.categoria)?.nombre}</Badge>
              {c.audiencia !== "todos" && <Badge tono="exito">{cat.comuna(c.audiencia)}</Badge>}
            </div>
            <h2 className="mt-2 text-lg font-semibold">{c.titulo}</h2>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-muted">{c.mensaje}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
