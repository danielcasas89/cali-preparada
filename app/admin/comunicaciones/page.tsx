"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Field, Input, Notice, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import { FilterSelect, Toolbar } from "@/components/tables/data-table";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { eliminarComunicado, guardarComunicado } from "@/lib/services/gestion";
import { comunicadoSchema, type ComunicadoInput } from "@/lib/validations";
import { AVISO_COMUNICADOS, CATEGORIAS_COMUNICADO } from "@/lib/data/constants";
import { formatDate, todayISO } from "@/lib/utils";
import type { Comunicado } from "@/types";

function ComunicadoForm({ comunicado, onClose }: { comunicado?: Comunicado; onClose: () => void }) {
  const cat = useCatalogos();
  const { toast, confirm } = useFeedback();
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<ComunicadoInput>({
    resolver: zodResolver(comunicadoSchema),
    defaultValues: comunicado ?? { titulo: "", mensaje: "", categoria: "prevencion", fechaPublicacion: todayISO(), audiencia: "todos", estado: "borrador" },
  });

  const guardar = (estado: "borrador" | "publicado") => {
    setValue("estado", estado);
    return handleSubmit(async (v) => {
      if (estado === "publicado" && comunicado?.estado !== "publicado") {
        const quienes = v.audiencia === "todos" ? "todos los ciudadanos" : `los ciudadanos de ${cat.comuna(v.audiencia)}`;
        const ok = await confirm({
          titulo: v.audiencia === "todos" ? "¿Publicar para toda la ciudad?" : "¿Publicar el comunicado?",
          mensaje: `«${v.titulo}» lo verán ${quienes} en el portal${v.fechaPublicacion > todayISO() ? ` desde el ${formatDate(v.fechaPublicacion)}` : " desde ahora"}.`,
          confirmar: "Publicar",
        });
        if (!ok) return;
      }
      try {
        await guardarComunicado({ ...v, estado }, comunicado?.id);
      } catch (e) {
        return toast("error", "No se pudo guardar", (e as Error).message);
      }
      toast(
        "exito",
        estado === "publicado" ? "Comunicado publicado" : "Borrador guardado",
        estado === "publicado" ? (v.fechaPublicacion > todayISO() ? `Será visible en el portal desde el ${formatDate(v.fechaPublicacion)}.` : "Ya es visible en el portal ciudadano.") : undefined,
      );
      onClose();
    })();
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={comunicado ? "Editar comunicado" : "Redactar comunicado"}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button variant="outline" loading={isSubmitting} onClick={() => guardar("borrador")}>Guardar borrador</Button>
          <Button variant="secondary" loading={isSubmitting} onClick={() => guardar("publicado")}>Publicar</Button>
        </>
      }
    >
      <form onSubmit={(e) => e.preventDefault()} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Título" required error={errors.titulo?.message} className="sm:col-span-2" htmlFor="titulo">
          <Input id="titulo" aria-invalid={!!errors.titulo} {...register("titulo")} />
        </Field>
        <Field label="Mensaje" required error={errors.mensaje?.message} className="sm:col-span-2" htmlFor="mensaje">
          <Textarea id="mensaje" className="min-h-[140px]" aria-invalid={!!errors.mensaje} {...register("mensaje")} />
        </Field>
        <Field label="Categoría" htmlFor="categoria">
          <Select id="categoria" {...register("categoria")}>{CATEGORIAS_COMUNICADO.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</Select>
        </Field>
        <Field label="Fecha de publicación" required error={errors.fechaPublicacion?.message} htmlFor="fecha">
          <Input id="fecha" type="date" {...register("fechaPublicacion")} />
        </Field>
        <Field label="Audiencia" className="sm:col-span-2" htmlFor="audiencia">
          <Select id="audiencia" {...register("audiencia")}>
            <option value="todos">Todos los ciudadanos</option>
            {cat.comunasActivas.map((c) => <option key={c.id} value={c.id}>Solo {c.nombre}</option>)}
          </Select>
        </Field>
      </form>
      <section className="mt-5">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">Así lo verán en el portal</p>
        <div className="mt-2 rounded-2xl border border-line bg-fog p-4">
          <p className="text-xs text-ink-muted">
            {formatDate(watch("fechaPublicacion"))} · {CATEGORIAS_COMUNICADO.find((x) => x.id === watch("categoria"))?.nombre}
            {watch("audiencia") !== "todos" && ` · ${cat.comuna(watch("audiencia"))}`}
          </p>
          <p className="mt-1 font-bold">{watch("titulo") || "Título del comunicado"}</p>
          <p className="mt-1 whitespace-pre-line text-sm text-ink/85">{watch("mensaje") || "El mensaje aparecerá aquí."}</p>
        </div>
        <p className="mt-2 text-xs text-ink-muted">Se muestra en el portal. No se envían correos, SMS ni notificaciones.</p>
      </section>
    </Modal>
  );
}

export default function ComunicacionesPage() {
  const cat = useCatalogos();
  const { toast, confirm } = useFeedback();
  const { puedeEditar } = useSesion();
  const editable = puedeEditar("comunicaciones");
  const { data: comunicados } = useCollection("comunicados");
  const [estado, setEstado] = useState("");
  const [editando, setEditando] = useState<Comunicado | "nuevo" | null>(null);
  const lista = [...comunicados].filter((c) => !estado || c.estado === estado).sort((a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion));

  const borrar = async (c: Comunicado) => {
    if (!(await confirm({ titulo: "Eliminar comunicado", mensaje: `«${c.titulo}» dejará de mostrarse en el portal.`, confirmar: "Eliminar", peligro: true }))) return;
    try {
      await eliminarComunicado(c.id);
    } catch (e) {
      return toast("error", "No se pudo eliminar", (e as Error).message);
    }
    toast("exito", "Comunicado eliminado");
  };

  return (
    <div>
      <PageHeader title="Comunicaciones oficiales" description="Redacte y publique comunicados para toda la ciudadanía o para una comuna." actions={editable && <Button onClick={() => setEditando("nuevo")}><Plus /> Redactar comunicado</Button>} />
      <Notice tono="alerta" className="mb-5">{AVISO_COMUNICADOS}</Notice>
      <Card>
        <Toolbar>
          <FilterSelect label="Todos los estados" value={estado} onChange={setEstado} options={[{ value: "publicado", label: "Publicados" }, { value: "borrador", label: "Borradores" }]} />
          <p className="text-sm text-ink-muted sm:ml-auto">{lista.length} comunicados</p>
        </Toolbar>
        {lista.length === 0 ? (
          <EmptyState icon={<Megaphone />} title="No hay comunicados" />
        ) : (
          <ul className="divide-y divide-line">
            {lista.map((c) => (
              <li key={c.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tono={c.estado === "publicado" ? "exito" : "neutro"}>{c.estado === "publicado" ? (c.fechaPublicacion > todayISO() ? "Programado" : "Publicado") : "Borrador"}</Badge>
                    <span className="text-xs text-ink-muted">{formatDate(c.fechaPublicacion)} · {CATEGORIAS_COMUNICADO.find((x) => x.id === c.categoria)?.nombre} · {c.audiencia === "todos" ? "Todos los ciudadanos" : cat.comuna(c.audiencia)}</span>
                  </div>
                  <h3 className="mt-1.5 font-semibold">{c.titulo}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{c.mensaje}</p>
                </div>
                {editable && (
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => setEditando(c)}><Pencil /> Editar</Button>
                    <Button size="icon" variant="ghost" onClick={() => borrar(c)} aria-label="Eliminar"><Trash2 /></Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editando && <ComunicadoForm comunicado={editando === "nuevo" ? undefined : editando} onClose={() => setEditando(null)} />}
    </div>
  );
}
