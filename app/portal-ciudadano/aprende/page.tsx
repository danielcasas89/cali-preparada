"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Search, BookOpen } from "lucide-react";
import { Card, EmptyState, Input } from "@/components/ui/primitives";
import { ContentArt } from "@/components/shared/content-art";
import { useCatalogos, useCollection } from "@/lib/hooks/use-data";
import { cn, normalize } from "@/lib/utils";

export default function AprendePage() {
  const cat = useCatalogos();
  const { data: contenidos } = useCollection("contenidos");
  const [categoria, setCategoria] = useState<string>("todas");
  const [q, setQ] = useState("");

  const publicados = contenidos.filter((c) => c.publicado);
  const categorias = cat.categoriasContenido.filter((c) => c.activo && publicados.some((p) => p.categoriaId === c.id));
  const lista = useMemo(
    () =>
      publicados.filter(
        (c) => (categoria === "todas" || c.categoriaId === categoria) && (!q || normalize(`${c.titulo} ${c.descripcion}`).includes(normalize(q))),
      ),
    [publicados, categoria, q],
  );

  return (
    <div>
      <h1 className="text-2xl font-bold">Aprende a prepararte</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-muted">Guías sencillas para antes, durante y después de un sismo. Contenido de demostración pendiente de validación por las entidades competentes.</p>

      <div className="relative mt-6 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar un tema" className="pl-9" aria-label="Buscar contenidos" />
      </div>

      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2" role="tablist" aria-label="Categorías">
        {[{ id: "todas", nombre: "Todas" }, ...categorias].map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={categoria === c.id}
            onClick={() => setCategoria(c.id)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors",
              categoria === c.id ? "border-brand bg-brand text-white" : "border-line bg-white text-ink-muted hover:text-ink",
            )}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <Card className="mt-4">
          <EmptyState icon={<BookOpen />} title="No encontramos contenidos" description="Pruebe con otra palabra o elija otra categoría." />
        </Card>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((c) => (
            <article key={c.id} className="flex flex-col overflow-hidden rounded-card border border-line bg-white">
              <ContentArt categoriaId={c.categoriaId} imagen={c.imagen} className="h-36" alt={c.titulo} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-medium text-guadua-dark">{cat.categoria(c.categoriaId)}</p>
                  {c.descargable && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-muted" title="Contenido descargable">
                      <Download className="size-3.5" /> Descargable
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 font-semibold leading-snug">{c.titulo}</h2>
                <p className="mt-1.5 flex-1 text-sm text-ink-muted">{c.descripcion}</p>
                <Link href={`/portal-ciudadano/aprende/${c.id}`} className="mt-4 self-start text-sm font-semibold text-brand hover:underline">
                  Consultar
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
