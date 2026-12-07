"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, EmptyState, Notice } from "@/components/ui/primitives";
import { ContentArt } from "@/components/shared/content-art";
import { useCatalogos, useCollection } from "@/lib/hooks/use-data";
import { formatDate } from "@/lib/utils";

export default function ContenidoDetalle() {
  const { id } = useParams<{ id: string }>();
  const cat = useCatalogos();
  const { data: contenidos, loading } = useCollection("contenidos");
  const c = contenidos.find((x) => x.id === id && x.publicado);

  if (loading) return null;
  if (!c)
    return (
      <Card>
        <EmptyState title="Este contenido no está disponible" description="Es posible que haya sido despublicado." action={<Link href="/portal-ciudadano/aprende" className={buttonVariants({ variant: "outline" })}>Volver a Aprende</Link>} />
      </Card>
    );

  const descargar = () => {
    const texto = `${c.titulo}\n${cat.categoria(c.categoriaId)}\n\n${c.descripcion}\n\n${c.cuerpo}\n\n— Contenido de demostración · CALI PREPARADA`;
    const url = URL.createObjectURL(new Blob([texto], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${c.titulo.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <article className="mx-auto max-w-2xl">
      <Link href="/portal-ciudadano/aprende" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Aprende
      </Link>
      <div className="mt-4 overflow-hidden rounded-card border border-line">
        <ContentArt categoriaId={c.categoriaId} imagen={c.imagen} className="h-48 sm:h-60" alt={c.titulo} />
      </div>
      <p className="mt-6 text-sm font-medium text-guadua-dark">{cat.categoria(c.categoriaId)}</p>
      <h1 className="mt-1 text-[26px] font-bold leading-tight">{c.titulo}</h1>
      <p className="mt-2 text-ink-muted">{c.descripcion}</p>
      <p className="mt-2 text-xs text-ink-faint">Publicado el {formatDate(c.fecha)}</p>

      <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-ink">
        {c.cuerpo.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {c.descargable && (
          <Button variant="secondary" onClick={descargar}>
            <Download /> Descargar contenido
          </Button>
        )}
        {c.enlace && (
          <a href={c.enlace} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
            <ExternalLink /> Abrir enlace o documento
          </a>
        )}
      </div>

      <Notice className="mt-8">Contenido de demostración. Antes de su uso público debe ser validado por las entidades competentes en gestión del riesgo.</Notice>
    </article>
  );
}
