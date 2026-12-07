"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Boxes, Download, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, Field, Input, Notice, PageHeader, Progress, Select, Textarea } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import { DataTable, FilterSelect, SearchInput, Toolbar, type Column } from "@/components/tables/data-table";
import { EstadoKitBadge } from "@/components/shared/status";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useConfiguracion, useSesion } from "@/lib/hooks/use-data";
import { actualizarKit, registrarExportacion } from "@/lib/services/gestion";
import { entregaKitSchema, type EntregaKitInput } from "@/lib/validations";
import { ESTADOS_KIT, KIT_ITEMS, METAS } from "@/lib/data/constants";
import { downloadCSV, formatDate, normalize, pct, todayISO } from "@/lib/utils";
import type { Kit } from "@/types";

function GestionKit({ kit, onClose, onActa }: { kit: Kit; onClose: () => void; onActa: () => void }) {
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { usuario, puedeEditar } = useSesion();
  const { data: hogares } = useCollection("hogares");
  const { data: kits } = useCollection("kits");
  const editable = puedeEditar("kits");
  const ocupados = new Set(kits.filter((k) => k.id !== kit.id && k.estado !== "disponible").map((k) => k.hogarId));
  const opciones = hogares.filter((h) => h.estado !== "borrador" && !ocupados.has(h.id)).sort((a, b) => a.codigo.localeCompare(b.codigo));

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<EntregaKitInput>({
    resolver: zodResolver(entregaKitSchema),
    defaultValues: {
      estado: kit.estado === "disponible" ? "asignado" : kit.estado,
      hogarId: kit.hogarId ?? "",
      responsable: kit.responsable ?? usuario?.nombre ?? "",
      fechaEntrega: kit.fechaEntrega ?? todayISO(),
      observaciones: kit.observaciones ?? "",
    },
  });
  const estado = watch("estado");

  const onSubmit = async (v: EntregaKitInput) => {
    try {
      await actualizarKit(kit.id, v);
      toast("exito", v.estado === "entregado" ? "Entrega registrada" : v.estado === "asignado" ? "Kit asignado" : "Kit liberado", `${kit.codigo} quedó en estado ${ESTADOS_KIT.find((e) => e.id === v.estado)?.nombre.toLowerCase()}.`);
      onClose();
    } catch (e) {
      toast("error", "No se pudo guardar", (e as Error).message);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Gestionar ${kit.codigo}`}
      description={<span className="inline-flex items-center gap-2">Estado actual: <EstadoKitBadge estado={kit.estado} /></span>}
      footer={
        <>
          {kit.estado === "entregado" && <Button variant="ghost" onClick={onActa}><FileText /> Ver acta de entrega</Button>}
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
          {editable && <Button type="submit" form="kit-form" loading={isSubmitting}>Guardar</Button>}
        </>
      }
    >
      {!editable ? (
        <Notice>Su rol tiene acceso de solo lectura a la gestión de kits.</Notice>
      ) : (
        <form id="kit-form" onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
          <Field label="Estado" htmlFor="estado" className="sm:col-span-2">
            <Select id="estado" {...register("estado")}>{ESTADOS_KIT.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</Select>
          </Field>
          {estado !== "disponible" && (
            <>
              <Field label="Hogar beneficiario" required error={errors.hogarId?.message} className="sm:col-span-2" htmlFor="hogarId" hint="Solo hogares caracterizados sin otro kit asignado">
                <Select id="hogarId" aria-invalid={!!errors.hogarId} {...register("hogarId")}>
                  <option value="">Seleccione…</option>
                  {opciones.map((h) => <option key={h.id} value={h.id}>{h.codigo} · {h.jefeHogar} · {cat.barrio(h.barrioId)}</option>)}
                </Select>
              </Field>
              <Field label="Responsable" required error={errors.responsable?.message} htmlFor="responsable">
                <Input id="responsable" {...register("responsable")} />
              </Field>
              {estado === "entregado" && (
                <Field label="Fecha de entrega" required error={errors.fechaEntrega?.message} htmlFor="fechaEntrega">
                  <Input id="fechaEntrega" type="date" max={todayISO()} {...register("fechaEntrega")} />
                </Field>
              )}
            </>
          )}
          <Field label="Observaciones" className="sm:col-span-2" htmlFor="obs">
            <Textarea id="obs" className="min-h-[72px]" {...register("observaciones")} />
          </Field>
        </form>
      )}
    </Modal>
  );
}

function Acta({ kit, onClose }: { kit: Kit; onClose: () => void }) {
  const cat = useCatalogos();
  const config = useConfiguracion();
  const { data: hogares } = useCollection("hogares");
  const h = hogares.find((x) => x.id === kit.hogarId);
  return (
    <Modal open onClose={onClose} size="lg" title={`Acta de entrega ${kit.actaNumero ?? ""}`} footer={<><Button variant="outline" onClick={onClose}>Cerrar</Button><Button onClick={() => window.print()}><Printer /> Imprimir</Button></>}>
      <div className="space-y-5 text-sm" id="acta">
        <div className="flex items-start justify-between border-b border-line pb-4">
          <div>
            <p className="font-bold">{config?.nombrePlataforma}</p>
            <p className="text-xs text-ink-muted">{config?.entidadResponsable}</p>
          </div>
          <p className="rounded bg-alerta-soft px-2 py-1 text-[11px] font-semibold text-alerta">DOCUMENTO DE DEMOSTRACIÓN</p>
        </div>
        <p>
          Se deja constancia de la entrega del kit de emergencia <strong>{kit.codigo}</strong> al hogar <strong>{h?.codigo}</strong>, representado por <strong>{kit.beneficiario}</strong>,
          documento {h?.documento}, ubicado en {h?.direccion}, barrio {cat.barrio(h?.barrioId)}, {cat.comuna(h?.comunaId)}, el día <strong>{formatDate(kit.fechaEntrega)}</strong>.
        </p>
        <div>
          <p className="mb-2 font-semibold">Elementos del kit</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-ink-muted">
            {KIT_ITEMS.slice(0, 9).map((i) => <li key={i.id}>☑ {i.nombre}</li>)}
          </ul>
        </div>
        {kit.observaciones && <p><span className="font-semibold">Observaciones:</span> {kit.observaciones}</p>}
        <div className="grid grid-cols-2 gap-8 pt-10">
          <div className="border-t border-ink/40 pt-2 text-center text-xs">Firma de quien recibe<br />{kit.beneficiario}</div>
          <div className="border-t border-ink/40 pt-2 text-center text-xs">Responsable de la entrega<br />{kit.responsable}</div>
        </div>
        <p className="text-[11px] text-ink-faint">Acta generada automáticamente con datos ficticios. No tiene validez legal.</p>
      </div>
    </Modal>
  );
}

export default function KitsPage() {
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { data: kits } = useCollection("kits");
  const { data: hogares } = useCollection("hogares");
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [acta, setActa] = useState<string | null>(null);

  const cuenta = (e: string) => kits.filter((k) => k.estado === e).length;
  const entregados = cuenta("entregado");
  const filtrados = useMemo(() => kits.filter((k) => (!estado || k.estado === estado) && (!q || normalize(`${k.codigo} ${k.beneficiario ?? ""} ${k.responsable ?? ""}`).includes(normalize(q)))), [kits, estado, q]);
  const hogar = (id?: string) => hogares.find((h) => h.id === id);

  const columns: Column<Kit>[] = [
    { key: "codigo", header: "Kit", cell: (k) => <span className="tabular whitespace-nowrap font-semibold text-brand">{k.codigo}</span> },
    { key: "benef", header: "Beneficiario", cell: (k) => k.beneficiario ? <div><p className="font-medium">{k.beneficiario}</p><p className="text-xs text-ink-muted">{hogar(k.hogarId)?.codigo} · {cat.barrio(hogar(k.hogarId)?.barrioId)}</p></div> : <span className="text-ink-faint">Sin asignar</span> },
    { key: "resp", header: "Responsable", cell: (k) => k.responsable ?? "—", hideOnMobile: true },
    { key: "fecha", header: "Entrega", cell: (k) => formatDate(k.fechaEntrega), hideOnMobile: true },
    { key: "acta", header: "Acta", cell: (k) => k.actaNumero ? <button className="tabular text-brand hover:underline" onClick={(e) => { e.stopPropagation(); setActa(k.id); }}>{k.actaNumero}</button> : "—", hideOnMobile: true },
    { key: "estado", header: "Estado", cell: (k) => <EstadoKitBadge estado={k.estado} /> },
  ];

  const exportar = () => {
    if (downloadCSV("kits-emergencia-demo", filtrados.map((k) => ({ kit: k.codigo, estado: k.estado, hogar: hogar(k.hogarId)?.codigo ?? "", beneficiario: k.beneficiario ?? "", comuna: hogar(k.hogarId) ? cat.comuna(hogar(k.hogarId)?.comunaId) : "", responsable: k.responsable ?? "", fecha_entrega: k.fechaEntrega ?? "", acta: k.actaNumero ?? "", observaciones: k.observaciones ?? "" })))) {
      registrarExportacion(`${filtrados.length} kits`);
      toast("exito", "CSV exportado");
    }
  };

  const kitSel = kits.find((k) => k.id === sel);
  const kitActa = kits.find((k) => k.id === acta);

  return (
    <div>
      <PageHeader title="Kits de emergencia" description="Control de los 125 kits físicos del programa: inventario, asignación a hogares caracterizados y actas de entrega." actions={<Button variant="outline" onClick={exportar}><Download /> Exportar CSV</Button>} />
      <Notice className="mb-5">Este módulo controla la entrega física de kits. Es independiente de la lista de verificación «Mi kit de emergencia» del portal ciudadano.</Notice>
      <Card className="mb-5 grid gap-6 p-5 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:items-center">
        <div>
          <p className="text-[13px] text-ink-muted">Avance de la meta de entrega</p>
          <p className="tabular mt-1 text-2xl font-bold">{entregados} <span className="text-base font-medium text-ink-faint">de {METAS.kits} kits</span></p>
          <Progress value={pct(entregados, METAS.kits)} tono="guadua" className="mt-2" label="Kits entregados" />
        </div>
        {ESTADOS_KIT.map((e) => (
          <button key={e.id} onClick={() => setEstado(estado === e.id ? "" : e.id)} className={`rounded-lg border p-3 text-left ${estado === e.id ? "border-brand bg-brand-soft/60" : "border-line hover:bg-fog"}`}>
            <EstadoKitBadge estado={e.id} />
            <p className="tabular mt-2 text-xl font-bold">{cuenta(e.id)}</p>
          </button>
        ))}
      </Card>
      <Card>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Buscar por código, beneficiario o responsable" />
          <FilterSelect label="Todos los estados" value={estado} onChange={setEstado} options={ESTADOS_KIT.map((e) => ({ value: e.id, label: e.nombre }))} />
        </Toolbar>
        <DataTable rows={filtrados} columns={columns} rowKey={(k) => k.id} onRowClick={(k) => setSel(k.id)} resetKey={`${q}${estado}`} empty={<EmptyState icon={<Boxes />} title="No hay kits con esos criterios" />} />
      </Card>
      {kitSel && <GestionKit kit={kitSel} onClose={() => setSel(null)} onActa={() => { setSel(null); setActa(kitSel.id); }} />}
      {kitActa && <Acta kit={kitActa} onClose={() => setActa(null)} />}
    </div>
  );
}
