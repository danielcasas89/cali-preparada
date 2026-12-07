"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Download, GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, Field, Input, PageHeader, Progress, Select, Textarea } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import { DataTable, FilterSelect, Toolbar, type Column } from "@/components/tables/data-table";
import { ImageInput } from "@/components/forms/fields";
import { EstadoActividadBadge } from "@/components/shared/status";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { eliminarActividad, guardarActividad, registrarExportacion } from "@/lib/services/gestion";
import { calcularIndicadores } from "@/lib/services/indicadores";
import { actividadSchema, type ActividadInput } from "@/lib/validations";
import { ESTADOS_ACTIVIDAD, METAS, TIPOS_ACTIVIDAD } from "@/lib/data/constants";
import { downloadCSV, formatDate, formatNumber, pct, todayISO } from "@/lib/utils";
import type { Actividad } from "@/types";

function ActividadForm({ actividad, onClose }: { actividad?: Actividad; onClose: () => void }) {
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { usuario } = useSesion();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<ActividadInput>({
    resolver: zodResolver(actividadSchema),
    defaultValues: actividad ?? { tipoId: "taller", nombre: "", fecha: todayISO(), comunaId: "", ubicacion: "", responsable: usuario?.nombre ?? "", participantes: 0, observaciones: "", estado: "realizada" },
  });
  const tipo = watch("tipoId");
  const metrica = TIPOS_ACTIVIDAD.find((t) => t.id === tipo)?.metrica ?? "Participantes";

  const onSubmit = async (v: ActividadInput) => {
    await guardarActividad(v, actividad?.id);
    toast("exito", actividad ? "Actividad actualizada" : "Actividad registrada", "Los indicadores del dashboard ya reflejan el cambio.");
    onClose();
  };

  return (
    <Modal open onClose={onClose} size="lg" title={actividad ? "Editar actividad" : "Registrar actividad"} footer={<><Button variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" form="actividad-form" loading={isSubmitting}>Guardar actividad</Button></>}>
      <form id="actividad-form" onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Tipo de actividad" required htmlFor="tipoId">
          <Select id="tipoId" {...register("tipoId")}>{TIPOS_ACTIVIDAD.map((t) => <option key={t.id} value={t.id}>{cat.tipoActividad(t.id) !== "—" ? cat.tipoActividad(t.id) : t.nombre}</option>)}</Select>
        </Field>
        <Field label="Estado" htmlFor="estado">
          <Select id="estado" {...register("estado")}>{ESTADOS_ACTIVIDAD.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</Select>
        </Field>
        <Field label="Nombre de la actividad" required error={errors.nombre?.message} className="sm:col-span-2" htmlFor="nombre">
          <Input id="nombre" aria-invalid={!!errors.nombre} {...register("nombre")} />
        </Field>
        <Field label="Fecha" required error={errors.fecha?.message} htmlFor="fecha">
          <Input id="fecha" type="date" {...register("fecha")} />
        </Field>
        <Field label="Comuna" required error={errors.comunaId?.message} htmlFor="comunaId">
          <Select id="comunaId" aria-invalid={!!errors.comunaId} {...register("comunaId")}>
            <option value="">Seleccione…</option>
            {cat.comunasActivas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </Select>
        </Field>
        <Field label="Barrio o ubicación" required error={errors.ubicacion?.message} htmlFor="ubicacion" hint={tipo === "mio" ? "Estación o terminal del MIO" : undefined}>
          <Input id="ubicacion" aria-invalid={!!errors.ubicacion} {...register("ubicacion")} />
        </Field>
        <Field label="Responsable" required error={errors.responsable?.message} htmlFor="responsable">
          <Input id="responsable" {...register("responsable")} />
        </Field>
        <Field label={metrica} error={errors.participantes?.message} htmlFor="participantes" hint={tipo === "taller" ? "Personas que completaron el taller" : "Estimación de personas alcanzadas en la jornada"}>
          <Input id="participantes" type="number" min={0} {...register("participantes")} />
        </Field>
        <Field label="Observaciones" className="sm:col-span-2" htmlFor="obs">
          <Textarea id="obs" className="min-h-[72px]" {...register("observaciones")} />
        </Field>
        <div className="sm:col-span-2">
          <ImageInput label="Evidencia fotográfica" value={watch("evidencia")} onChange={(v) => setValue("evidencia", v)} />
        </div>
      </form>
    </Modal>
  );
}

export default function ActividadesPage() {
  const cat = useCatalogos();
  const { toast, confirm } = useFeedback();
  const { puedeEditar } = useSesion();
  const editable = puedeEditar("actividades");
  const { data: actividades } = useCollection("actividades");
  const [tipo, setTipo] = useState("");
  const [comuna, setComuna] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [editando, setEditando] = useState<Actividad | "nueva" | null>(null);

  const filtradas = useMemo(
    () => actividades.filter((a) => (!tipo || a.tipoId === tipo) && (!comuna || a.comunaId === comuna) && (!desde || a.fecha >= desde) && (!hasta || a.fecha <= hasta)),
    [actividades, tipo, comuna, desde, hasta],
  );
  const ind = calcularIndicadores({ hogares: [], kits: [], reportes: [], ciudadanos: [], actividades: filtradas });
  const tarjetas = [
    { label: "Personas capacitadas en talleres", valor: ind.capacitados, meta: METAS.capacitados },
    { label: "Jornadas en estaciones y terminales del MIO", valor: ind.jornadasMio, meta: METAS.jornadasMio },
    { label: "Jornadas en bulevares y centros comerciales", valor: ind.jornadasBulevares, meta: METAS.jornadasBulevares },
    { label: "Personas impactadas (estimado)", valor: ind.alcance - ind.capacitados, meta: METAS.alcance },
  ];

  const borrar = async (a: Actividad) => {
    if (!(await confirm({ titulo: "Eliminar actividad", mensaje: `¿Eliminar «${a.nombre}» del ${formatDate(a.fecha)}?`, confirmar: "Eliminar", peligro: true }))) return;
    await eliminarActividad(a.id);
    toast("exito", "Actividad eliminada");
  };

  const columns: Column<Actividad>[] = [
    { key: "fecha", header: "Fecha", cell: (a) => <span className="tabular whitespace-nowrap">{formatDate(a.fecha)}</span> },
    { key: "act", header: "Actividad", cell: (a) => <div><p className="font-medium">{a.nombre}</p><p className="text-xs text-ink-muted">{TIPOS_ACTIVIDAD.find((t) => t.id === a.tipoId)?.nombre}</p></div> },
    { key: "lugar", header: "Lugar", cell: (a) => <div><p>{a.ubicacion}</p><p className="text-xs text-ink-muted">{cat.comuna(a.comunaId)}</p></div>, hideOnMobile: true },
    { key: "resp", header: "Responsable", cell: (a) => a.responsable, hideOnMobile: true },
    { key: "part", header: "Personas", cell: (a) => <div className="tabular text-right"><p className="font-semibold">{formatNumber(a.participantes)}</p><p className="text-[11px] text-ink-muted">{a.tipoId === "taller" ? "capacitadas" : "impactadas est."}</p></div>, className: "text-right" },
    { key: "estado", header: "Estado", cell: (a) => <EstadoActividadBadge estado={a.estado} /> },
    ...(editable
      ? [{ key: "acc", header: "", className: "w-24", cell: (a: Actividad) => (
          <div className="flex justify-end gap-1">
            <Button size="icon" variant="ghost" onClick={() => setEditando(a)} aria-label="Editar"><Pencil /></Button>
            <Button size="icon" variant="ghost" onClick={() => borrar(a)} aria-label="Eliminar"><Trash2 /></Button>
          </div>
        ) }]
      : []),
  ];

  const exportar = () => {
    if (downloadCSV("actividades-demo", filtradas.map((a) => ({ fecha: a.fecha, tipo: TIPOS_ACTIVIDAD.find((t) => t.id === a.tipoId)?.nombre, nombre: a.nombre, comuna: cat.comuna(a.comunaId), ubicacion: a.ubicacion, responsable: a.responsable, personas: a.participantes, metrica: a.tipoId === "taller" ? "capacitadas" : "impactadas (estimado)", estado: a.estado, observaciones: a.observaciones })))) {
      registrarExportacion(`${filtradas.length} actividades`);
      toast("exito", "CSV exportado");
    }
  };

  return (
    <div>
      <PageHeader
        title="Capacitaciones y actividades"
        description="Talleres comunitarios e intervenciones en MIO, bulevares y centros comerciales. Las personas capacitadas se cuentan aparte de las impactadas estimadas."
        actions={<><Button variant="outline" onClick={exportar}><Download /> Exportar CSV</Button>{editable && <Button onClick={() => setEditando("nueva")}><Plus /> Registrar actividad</Button>}</>}
      />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tarjetas.map((t) => (
          <Card key={t.label} className="p-5">
            <p className="text-[13px] text-ink-muted">{t.label}</p>
            <p className="tabular mt-2 text-2xl font-bold">{formatNumber(t.valor)}</p>
            <p className="tabular text-xs text-ink-muted">Meta {formatNumber(t.meta)} · {pct(t.valor, t.meta)}%</p>
            <Progress value={pct(t.valor, t.meta)} className="mt-3" tono="guadua" label={t.label} />
          </Card>
        ))}
      </div>
      <Card>
        <Toolbar>
          <FilterSelect label="Todos los tipos" value={tipo} onChange={setTipo} options={TIPOS_ACTIVIDAD.map((t) => ({ value: t.id, label: t.nombre }))} />
          <FilterSelect label="Todas las comunas" value={comuna} onChange={setComuna} options={cat.comunas.map((c) => ({ value: c.id, label: c.nombre }))} />
          <label className="flex items-center gap-2 text-sm text-ink-muted"><CalendarDays className="size-4" /> Desde <Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="w-auto" /></label>
          <label className="flex items-center gap-2 text-sm text-ink-muted">Hasta <Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="w-auto" /></label>
          {(tipo || comuna || desde || hasta) && <Button variant="ghost" size="sm" onClick={() => { setTipo(""); setComuna(""); setDesde(""); setHasta(""); }}>Limpiar filtros</Button>}
        </Toolbar>
        <DataTable rows={filtradas} columns={columns} rowKey={(a) => a.id} resetKey={`${tipo}${comuna}${desde}${hasta}`} empty={<EmptyState icon={<GraduationCap />} title="No hay actividades en este rango" />} />
      </Card>
      {editando && <ActividadForm actividad={editando === "nueva" ? undefined : editando} onClose={() => setEditando(null)} />}
    </div>
  );
}
