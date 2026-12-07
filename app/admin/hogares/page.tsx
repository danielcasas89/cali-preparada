"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Home, Plus } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { DataTable, FilterSelect, SearchInput, Toolbar, type Column } from "@/components/tables/data-table";
import { EstadoHogarBadge } from "@/components/shared/status";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { registrarExportacion } from "@/lib/services/gestion";
import { ESTADOS_CARACTERIZACION, METAS, NIVELES_DANO } from "@/lib/data/constants";
import { downloadCSV, formatDate, formatNumber, normalize, pct } from "@/lib/utils";
import type { Hogar } from "@/types";

export default function HogaresPage() {
  const router = useRouter();
  const cat = useCatalogos();
  const { toast } = useFeedback();
  const { puedeEditar } = useSesion();
  const { data: hogares } = useCollection("hogares");
  const [q, setQ] = useState("");
  const [comuna, setComuna] = useState("");
  const [estado, setEstado] = useState("");

  const filtrados = useMemo(() => {
    const nq = normalize(q);
    return hogares.filter(
      (h) =>
        (!comuna || h.comunaId === comuna) &&
        (!estado || h.estado === estado) &&
        (!nq || normalize(`${h.jefeHogar} ${h.documento} ${h.direccion} ${cat.barrio(h.barrioId)} ${h.codigo}`).includes(nq)),
    );
  }, [hogares, q, comuna, estado, cat]);

  const caracterizados = hogares.filter((h) => h.estado !== "borrador").length;

  const exportar = () => {
    const ok = downloadCSV(
      "hogares-caracterizados-demo",
      filtrados.map((h) => ({
        codigo: h.codigo,
        jefe_hogar: h.jefeHogar,
        documento: h.documento,
        comuna: cat.comuna(h.comunaId),
        barrio: cat.barrio(h.barrioId),
        direccion: h.direccion,
        tipo_vivienda: cat.tipoVivienda(h.tipoViviendaId),
        integrantes: h.integrantes,
        ninos: h.ninos,
        mayores: h.mayores,
        discapacidad: h.discapacidad,
        danos: NIVELES_DANO.find((n) => n.id === h.danos)?.nombre,
        tiene_plan: h.tienePlan ? "Sí" : "No",
        tiene_maleta: h.tieneMaleta ? "Sí" : "No",
        estado: h.estado,
        fecha_encuesta: h.fechaEncuesta,
        encuestador: h.encuestador,
      })),
    );
    if (ok) {
      registrarExportacion(`${filtrados.length} hogares`);
      toast("exito", "CSV exportado", `${filtrados.length} registros ficticios.`);
    } else toast("error", "No hay registros para exportar");
  };

  const columns: Column<Hogar>[] = [
    { key: "codigo", header: "Código", cell: (h) => <span className="tabular whitespace-nowrap font-semibold text-brand">{h.codigo}</span> },
    { key: "jefe", header: "Jefe de hogar", cell: (h) => <div><p className="font-medium">{h.jefeHogar}</p><p className="tabular text-xs text-ink-muted">Doc. {h.documento}</p></div> },
    { key: "ubic", header: "Ubicación", cell: (h) => <div><p>{cat.barrio(h.barrioId)}</p><p className="text-xs text-ink-muted">{cat.comuna(h.comunaId)} · {h.direccion}</p></div> },
    { key: "integrantes", header: "Integrantes", cell: (h) => <span className="tabular">{h.integrantes}</span>, hideOnMobile: true, className: "text-center" },
    { key: "danos", header: "Daños", cell: (h) => NIVELES_DANO.find((n) => n.id === h.danos)?.nombre, hideOnMobile: true },
    { key: "fecha", header: "Encuesta", cell: (h) => formatDate(h.fechaEncuesta), hideOnMobile: true },
    { key: "estado", header: "Estado", cell: (h) => <EstadoHogarBadge estado={h.estado} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Caracterización de hogares"
        description={`${formatNumber(caracterizados)} de ${formatNumber(METAS.hogares)} encuestas caracterizadas (${pct(caracterizados, METAS.hogares)}% de la meta). Datos ficticios.`}
        actions={
          <>
            <Button variant="outline" onClick={exportar}><Download /> Exportar CSV</Button>
            {puedeEditar("hogares") && <Link href="/admin/hogares/nuevo" className={buttonVariants()}><Plus /> Nuevo hogar</Link>}
          </>
        }
      />
      <Card>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Buscar por nombre, documento, dirección o barrio" />
          <FilterSelect label="Todas las comunas" value={comuna} onChange={setComuna} options={cat.comunas.map((c) => ({ value: c.id, label: c.nombre }))} />
          <FilterSelect label="Todos los estados" value={estado} onChange={setEstado} options={ESTADOS_CARACTERIZACION.map((e) => ({ value: e.id, label: e.nombre }))} />
        </Toolbar>
        <DataTable
          rows={filtrados}
          columns={columns}
          rowKey={(h) => h.id}
          onRowClick={(h) => router.push(`/admin/hogares/${h.id}`)}
          resetKey={`${q}|${comuna}|${estado}`}
          empty={<EmptyState icon={<Home />} title="No hay hogares con esos criterios" description="Ajuste la búsqueda o los filtros." />}
        />
      </Card>
    </div>
  );
}
