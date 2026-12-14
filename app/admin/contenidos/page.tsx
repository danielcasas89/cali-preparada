"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Eye, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card, Checkbox, EmptyState, Field, Input, PageHeader, Select, Switch, Textarea } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import { DataTable, FilterSelect, SearchInput, Toolbar, type Column } from "@/components/tables/data-table";
import { ImageInput } from "@/components/forms/fields";
import { ContentArt } from "@/components/shared/content-art";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { alternarPublicacionContenido, eliminarContenido, guardarContenido } from "@/lib/services/gestion";
import { contenidoSchema, type ContenidoInput } from "@/lib/validations";
import { formatDate, normalize } from "@/lib/utils";
import type { Contenido } from "@/types";

function ContenidoForm({ contenido, onClose }: { contenido?: Contenido; onClose: () => void }) {
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<ContenidoInput>({
    resolver: zodResolver(contenidoSchema),
    defaultValues: contenido
      ? { titulo: contenido.titulo, descripcion: contenido.descripcion, cuerpo: contenido.cuerpo, categoriaId: contenido.categoriaId, imagen: contenido.imagen, enlace: contenido.enlace ?? "", descargable: contenido.descargable, publicado: contenido.publicado }
      : { titulo: "", descripcion: "", cuerpo: "", categoriaId: "", enlace: "", descargable: true, publicado: true },
  });

  const onSubmit = async (v: ContenidoInput) => {
    try {
      await guardarContenido(v, contenido?.id);
      toast("exito", contenido ? "Contenido actualizado" : v.publicado ? "Contenido publicado" : "Borrador guardado", v.publicado ? "Ya aparece en el repositorio del portal ciudadano." : undefined);
      onClose();
    } catch (e) {
      toast("error", "No se pudo guardar", (e as Error).message);
    }
  };

  return (
    <Modal open onClose={onClose} size="lg" title={contenido ? "Editar contenido" : "Nuevo contenido"} footer={<><Button variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" form="contenido-form" loading={isSubmitting}>{watch("publicado") ? "Guardar y publicar" : "Guardar borrador"}</Button></>}>
      <form id="contenido-form" onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Título" required error={errors.titulo?.message} className="sm:col-span-2" htmlFor="titulo">
          <Input id="titulo" aria-invalid={!!errors.titulo} {...register("titulo")} />
        </Field>
        <Field label="Categoría" required error={errors.categoriaId?.message} htmlFor="categoriaId">
          <Select id="categoriaId" aria-invalid={!!errors.categoriaId} {...register("categoriaId")}>
            <option value="">Seleccione…</option>
            {cat.categoriasContenido.filter((c) => c.activo).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </Select>
        </Field>
        <Field label="Enlace o documento (opcional)" error={errors.enlace?.message} htmlFor="enlace">
          <Input id="enlace" type="url" placeholder="https://" {...register("enlace")} />
        </Field>
        <Field label="Descripción breve" required error={errors.descripcion?.message} className="sm:col-span-2" htmlFor="descripcion">
          <Input id="descripcion" aria-invalid={!!errors.descripcion} {...register("descripcion")} />
        </Field>
        <Field label="Contenido" required error={errors.cuerpo?.message} className="sm:col-span-2" hint="Separe los párrafos con una línea en blanco." htmlFor="cuerpo">
          <Textarea id="cuerpo" className="min-h-[160px]" aria-invalid={!!errors.cuerpo} {...register("cuerpo")} />
        </Field>
        <div className="sm:col-span-2">
          <ImageInput label="Imagen (opcional)" value={watch("imagen")} onChange={(v) => setValue("imagen", v)} hint="Si no agrega una imagen se usa la ilustración de la categoría." />
        </div>
        <Checkbox {...register("descargable")} label="Permitir descarga" />
        <Checkbox {...register("publicado")} label="Publicar en el portal ciudadano" />
      </form>
    </Modal>
  );
}

export default function ContenidosPage() {
  const cat = useCatalogos();
  const { toast, confirm } = useFeedback();
  const { puedeEditar } = useSesion();
  const editable = puedeEditar("contenidos");
  const { data: contenidos } = useCollection("contenidos");
  const [q, setQ] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("");
  const [editando, setEditando] = useState<Contenido | "nuevo" | null>(null);

  const filtrados = useMemo(
    () => contenidos.filter((c) => (!categoria || c.categoriaId === categoria) && (!estado || String(c.publicado) === estado) && (!q || normalize(c.titulo).includes(normalize(q)))),
    [contenidos, categoria, estado, q],
  );

  const borrar = async (c: Contenido) => {
    if (!(await confirm({ titulo: "Eliminar contenido", mensaje: `«${c.titulo}» dejará de estar disponible en el portal.`, confirmar: "Eliminar", peligro: true }))) return;
    try {
      await eliminarContenido(c.id);
    } catch (e) {
      return toast("error", "No se pudo eliminar", (e as Error).message);
    }
    toast("exito", "Contenido eliminado");
  };

  const columns: Column<Contenido>[] = [
    { key: "c", header: "Contenido", cell: (c) => (
      <div className="flex items-center gap-3">
        <ContentArt categoriaId={c.categoriaId} imagen={c.imagen} className="h-11 w-14 shrink-0 rounded-md [&_svg.relative]:size-5" alt="" />
        <div className="min-w-0"><p className="font-medium">{c.titulo}</p><p className="line-clamp-1 text-xs text-ink-muted">{c.descripcion}</p></div>
      </div>
    ) },
    { key: "cat", header: "Categoría", cell: (c) => cat.categoria(c.categoriaId), hideOnMobile: true },
    { key: "f", header: "Fecha", cell: (c) => formatDate(c.fecha), hideOnMobile: true },
    { key: "d", header: "Descarga", cell: (c) => c.descargable ? <span className="inline-flex items-center gap-1 text-xs"><Download className="size-3.5" /> Sí</span> : <span className="text-xs text-ink-faint">No</span>, hideOnMobile: true },
    { key: "p", header: "Publicado", cell: (c) => editable ? (
      <div onClick={(e) => e.stopPropagation()}><Switch checked={c.publicado} label={`Publicar ${c.titulo}`} onChange={async () => { try { await alternarPublicacionContenido(c.id); toast("exito", c.publicado ? "Contenido despublicado" : "Contenido publicado"); } catch (e) { toast("error", "No se pudo cambiar", (e as Error).message); } }} /></div>
    ) : <Badge tono={c.publicado ? "exito" : "neutro"}>{c.publicado ? "Publicado" : "Borrador"}</Badge> },
    { key: "a", header: "", className: "w-32", cell: (c) => (
      <div className="flex justify-end gap-1">
        {c.publicado && <Link href={`/portal-ciudadano/aprende/${c.id}`} target="_blank" className="grid size-9 place-items-center rounded-lg text-ink-muted hover:bg-fog" aria-label="Ver en el portal"><Eye className="size-4" /></Link>}
        {editable && <><Button size="icon" variant="ghost" onClick={() => setEditando(c)} aria-label="Editar"><Pencil /></Button><Button size="icon" variant="ghost" onClick={() => borrar(c)} aria-label="Eliminar"><Trash2 /></Button></>}
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title="Gestión de contenidos" description="Contenidos educativos del repositorio ciudadano. Los publicados aparecen de inmediato en «Aprende»." actions={editable && <Button onClick={() => setEditando("nuevo")}><Plus /> Nuevo contenido</Button>} />
      <Card>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Buscar por título" />
          <FilterSelect label="Todas las categorías" value={categoria} onChange={setCategoria} options={cat.categoriasContenido.map((c) => ({ value: c.id, label: c.nombre }))} />
          <FilterSelect label="Todos los estados" value={estado} onChange={setEstado} options={[{ value: "true", label: "Publicado" }, { value: "false", label: "Borrador" }]} />
        </Toolbar>
        <DataTable rows={filtrados} columns={columns} rowKey={(c) => c.id} resetKey={`${q}${categoria}${estado}`} empty={<EmptyState icon={<FileText />} title="No hay contenidos" action={editable && <Button onClick={() => setEditando("nuevo")}><Plus /> Crear el primero</Button>} />} />
      </Card>
      {editando && <ContenidoForm contenido={editando === "nuevo" ? undefined : editando} onClose={() => setEditando(null)} />}
    </div>
  );
}
