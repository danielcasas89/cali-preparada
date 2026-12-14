"use client";

import { useMemo, useState } from "react";
import { Download, ImageOff, Inbox, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, DefinitionList, EmptyState, Field, Notice, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import { DataTable, FilterSelect, SearchInput, Toolbar, type Column } from "@/components/tables/data-table";
import { EstadoReporteBadge } from "@/components/shared/status";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { agregarObservacion, asignarResponsable, cambiarEstadoReporte, registrarExportacion } from "@/lib/services/gestion";
import { ESTADOS_REPORTE, TRANSICIONES_REPORTE } from "@/lib/data/constants";
import { downloadCSV, formatDate, formatDateTime, normalize } from "@/lib/utils";
import type { EstadoReporte, Reporte } from "@/types";

const ACCION: Partial<Record<EstadoReporte, { label: string; variant: "primary" | "secondary" | "outline" | "danger" }>> = {
  en_revision: { label: "Dejar en revisión", variant: "outline" },
  validado: { label: "Validar", variant: "primary" },
  descartado: { label: "Descartar", variant: "danger" },
  en_gestion: { label: "Marcar en gestión", variant: "primary" },
  cerrado: { label: "Cerrar reporte", variant: "secondary" },
};

function DetalleReporte({ reporte, onClose }: { reporte: Reporte; onClose: () => void }) {
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { puedeEditar } = useSesion();
  const { data: usuarios } = useCollection("usuarios");
  const { data: ciudadanos } = useCollection("ciudadanos");
  const [nota, setNota] = useState("");
  const [obs, setObs] = useState("");
  const [busy, setBusy] = useState(false);
  const editable = puedeEditar("reportes");
  const ciudadano = ciudadanos.find((c) => c.id === reporte.ciudadanoId);

  const cambiar = async (a: EstadoReporte) => {
    if (a === "descartado" && !nota.trim()) return toast("error", "Indique el motivo", "Para descartar un reporte escriba el motivo en la nota del cambio.");
    setBusy(true);
    try {
      await cambiarEstadoReporte(reporte.id, a, nota.trim());
      setNota("");
      toast("exito", "Estado actualizado", `${reporte.radicado} ahora está ${ESTADOS_REPORTE.find((e) => e.id === a)?.nombre.toLowerCase()}. El ciudadano verá el cambio en «Mis reportes».`);
    } catch (e) {
      toast("error", "No se pudo cambiar el estado", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const guardarObs = async () => {
    if (obs.trim().length < 3) return;
    await agregarObservacion(reporte.id, obs.trim());
    setObs("");
    toast("exito", "Observación agregada");
  };

  return (
    <Modal open onClose={onClose} variant="panel" size="lg" title={<span className="tabular">{reporte.radicado}</span>} description={`${cat.tipoRiesgo(reporte.tipoRiesgoId)} · Recibido el ${formatDateTime(reporte.fecha)}`}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <EstadoReporteBadge estado={reporte.estado} />
          <span className="text-xs text-ink-muted">Información para revisión institucional. No constituye una alerta oficial.</span>
        </div>

        <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
          {reporte.foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={reporte.foto} alt="Fotografía del reporte" className="aspect-[4/3] w-full rounded-lg border border-line object-cover" />
          ) : (
            <div className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-line bg-fog text-center text-xs text-ink-muted">
              <div><ImageOff className="mx-auto mb-1 size-6" /> Sin fotografía</div>
            </div>
          )}
          <div>
            <p className="text-sm leading-relaxed">{reporte.descripcion}</p>
            <p className="mt-3 flex items-start gap-1.5 text-sm text-ink-muted">
              <MapPin className="mt-0.5 size-4 shrink-0" /> {reporte.direccion}, {cat.barrio(reporte.barrioId)}, {cat.comuna(reporte.comunaId)}
            </p>
            <p className="tabular mt-1 pl-[22px] text-xs text-ink-faint">Ubicación aproximada (centro de la comuna): {reporte.lat}, {reporte.lng}</p>
          </div>
        </div>

        <DefinitionList items={[
          ["Reportado por", reporte.reportante?.nombre ?? (ciudadano ? `${ciudadano.nombres} ${ciudadano.apellidos}` : "Ciudadano no identificado")],
          ["Contacto", [reporte.reportante?.telefono ?? ciudadano?.telefono, reporte.reportante?.email].filter(Boolean).join(" · ")],
          ["Fecha del reporte", formatDate(reporte.fecha)],
          ["Responsable de revisión", reporte.responsable ?? "Sin asignar"],
        ]} />

        {editable ? (
          <div className="space-y-4 rounded-card border border-line p-4">
            <Field label="Responsable de revisión" htmlFor="resp">
              <Select id="resp" value={reporte.responsable ?? ""} onChange={(e) => e.target.value && asignarResponsable(reporte.id, e.target.value).then(() => toast("exito", "Responsable asignado"))}>
                <option value="">Sin asignar</option>
                {usuarios.filter((u) => u.activo).map((u) => <option key={u.id} value={u.nombre}>{u.nombre}</option>)}
              </Select>
            </Field>
            {TRANSICIONES_REPORTE[reporte.estado].length > 0 ? (
              <>
                <Field label="Nota del cambio de estado" hint="Obligatoria para descartar. Queda en el historial." htmlFor="nota">
                  <Textarea id="nota" className="min-h-[64px]" value={nota} onChange={(e) => setNota(e.target.value)} />
                </Field>
                <div className="flex flex-wrap gap-2">
                  {TRANSICIONES_REPORTE[reporte.estado].map((a) => (
                    <Button key={a} size="sm" variant={ACCION[a]?.variant ?? "outline"} disabled={busy} onClick={() => cambiar(a)}>
                      {ACCION[a]?.label ?? a}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-ink-muted">Este reporte está cerrado. No admite más cambios de estado.</p>
            )}
          </div>
        ) : (
          <Notice>Su rol tiene acceso de solo lectura a los reportes.</Notice>
        )}

        <section>
          <h3 className="text-sm font-semibold">Observaciones internas</h3>
          <ul className="mt-2 space-y-2">
            {reporte.observaciones.length === 0 && <li className="text-sm text-ink-muted">Sin observaciones.</li>}
            {reporte.observaciones.map((o) => (
              <li key={o.id} className="rounded-lg bg-fog p-3 text-sm">
                <p>{o.texto}</p>
                <p className="mt-1 text-xs text-ink-muted">{o.autor} · {formatDateTime(o.fecha)}</p>
              </li>
            ))}
          </ul>
          {editable && (
            <div className="mt-3 flex gap-2">
              <Textarea value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Escriba una observación interna (no visible para el ciudadano)" className="min-h-[44px] flex-1" aria-label="Nueva observación" />
              <Button variant="outline" onClick={guardarObs} disabled={obs.trim().length < 3} aria-label="Agregar observación"><Send /></Button>
            </div>
          )}
        </section>

        <section>
          <h3 className="text-sm font-semibold">Historial de cambios</h3>
          <ol className="mt-3 space-y-3 border-l-2 border-line pl-4">
            {[...reporte.historial].reverse().map((h) => (
              <li key={h.id} className="relative text-sm">
                <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full border-2 border-white bg-brand" />
                <p>
                  {h.de ? <>{ESTADOS_REPORTE.find((e) => e.id === h.de)?.nombre} → </> : null}
                  <span className="font-semibold">{ESTADOS_REPORTE.find((e) => e.id === h.a)?.nombre}</span>
                </p>
                <p className="text-xs text-ink-muted">{h.autor} · {formatDateTime(h.fecha)}</p>
                {h.nota && <p className="mt-0.5 text-xs text-ink">Nota: {h.nota}</p>}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Modal>
  );
}

export default function ReportesAdminPage() {
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { data: reportes } = useCollection("reportes");
  const [q, setQ] = useState("");
  const [comuna, setComuna] = useState("");
  const [tipo, setTipo] = useState("");
  const [estado, setEstado] = useState("");
  const [sel, setSel] = useState<string | null>(null);

  const filtrados = useMemo(
    () =>
      reportes.filter(
        (r) =>
          (!comuna || r.comunaId === comuna) &&
          (!tipo || r.tipoRiesgoId === tipo) &&
          (!estado || r.estado === estado) &&
          (!q || normalize(`${r.radicado} ${r.descripcion} ${r.direccion} ${cat.barrio(r.barrioId)}`).includes(normalize(q))),
      ),
    [reportes, comuna, tipo, estado, q, cat],
  );
  const seleccionado = reportes.find((r) => r.id === sel);
  const conteo = (e: EstadoReporte) => reportes.filter((r) => r.estado === e).length;

  const columns: Column<Reporte>[] = [
    { key: "rad", header: "Radicado", cell: (r) => <span className="tabular whitespace-nowrap font-semibold text-brand">{r.radicado}</span> },
    { key: "tipo", header: "Tipo de riesgo", cell: (r) => <div><p className="font-medium">{cat.tipoRiesgo(r.tipoRiesgoId)}</p><p className="line-clamp-1 max-w-xs text-xs text-ink-muted">{r.descripcion}</p></div> },
    { key: "ubic", header: "Ubicación", cell: (r) => <div><p>{cat.barrio(r.barrioId)}</p><p className="text-xs text-ink-muted">{cat.comuna(r.comunaId)}</p></div>, hideOnMobile: true },
    { key: "fecha", header: "Fecha", cell: (r) => formatDate(r.fecha), hideOnMobile: true },
    { key: "resp", header: "Responsable", cell: (r) => r.responsable ?? <span className="text-ink-faint">Sin asignar</span>, hideOnMobile: true },
    { key: "estado", header: "Estado", cell: (r) => <EstadoReporteBadge estado={r.estado} /> },
  ];

  const exportar = () => {
    if (downloadCSV("reportes-ciudadanos", filtrados.map((r) => ({ radicado: r.radicado, tipo: cat.tipoRiesgo(r.tipoRiesgoId), comuna: cat.comuna(r.comunaId), barrio: cat.barrio(r.barrioId), direccion: r.direccion, fecha: r.fecha.slice(0, 10), estado: ESTADOS_REPORTE.find((e) => e.id === r.estado)?.nombre, responsable: r.responsable ?? "", descripcion: r.descripcion })))) {
      registrarExportacion(`${filtrados.length} reportes ciudadanos`);
      toast("exito", "CSV exportado");
    }
  };

  return (
    <div>
      <PageHeader title="Reportes ciudadanos" description="Bandeja de revisión institucional. Los reportes no generan alertas públicas automáticas." actions={<Button variant="outline" onClick={exportar}><Download /> Exportar CSV</Button>} />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {ESTADOS_REPORTE.map((e) => (
          <button key={e.id} onClick={() => setEstado(estado === e.id ? "" : e.id)} className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm ${estado === e.id ? "border-brand bg-brand-soft text-brand" : "border-line bg-white text-ink-muted hover:text-ink"}`}>
            {e.nombre} <span className="tabular font-semibold text-ink">{conteo(e.id)}</span>
          </button>
        ))}
      </div>
      <Card>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Buscar por radicado, descripción o barrio" />
          <FilterSelect label="Todas las comunas" value={comuna} onChange={setComuna} options={cat.comunas.map((c) => ({ value: c.id, label: c.nombre }))} />
          <FilterSelect label="Todos los tipos" value={tipo} onChange={setTipo} options={cat.tiposRiesgo.map((t) => ({ value: t.id, label: t.nombre }))} />
          <FilterSelect label="Todos los estados" value={estado} onChange={setEstado} options={ESTADOS_REPORTE.map((e) => ({ value: e.id, label: e.nombre }))} />
        </Toolbar>
        <DataTable rows={filtrados} columns={columns} rowKey={(r) => r.id} onRowClick={(r) => setSel(r.id)} resetKey={`${q}${comuna}${tipo}${estado}`} empty={<EmptyState icon={<Inbox />} title="No hay reportes con esos criterios" />} />
      </Card>
      {seleccionado && <DetalleReporte reporte={seleccionado} onClose={() => setSel(null)} />}
    </div>
  );
}
