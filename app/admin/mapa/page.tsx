"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Card, CardHeader, Checkbox, Notice, PageHeader, Skeleton } from "@/components/ui/primitives";
import { FilterSelect } from "@/components/tables/data-table";
import { useCatalogos, useCollection } from "@/lib/hooks/use-data";
import { ESTADOS_REPORTE } from "@/lib/data/constants";
import type { MapPoint } from "@/components/maps/geo-map";

const GeoMap = dynamic(() => import("@/components/maps/geo-map"), { ssr: false, loading: () => <Skeleton className="h-full w-full rounded-none" /> });

export default function MapaPage() {
  const cat = useCatalogos();
  const { data: hogares } = useCollection("hogares");
  const { data: reportes } = useCollection("reportes");
  const [comuna, setComuna] = useState("");
  const [tipoRiesgo, setTipoRiesgo] = useState("");
  const [verHogares, setVerHogares] = useState(true);
  const [verReportes, setVerReportes] = useState(true);
  const [verConcentracion, setVerConcentracion] = useState(true);

  const h = useMemo(() => hogares.filter((x) => x.estado !== "borrador" && (!comuna || x.comunaId === comuna)), [hogares, comuna]);
  const r = useMemo(() => reportes.filter((x) => (!comuna || x.comunaId === comuna) && (!tipoRiesgo || x.tipoRiesgoId === tipoRiesgo)), [reportes, comuna, tipoRiesgo]);

  const points: MapPoint[] = [
    ...(verHogares ? h.map((x) => ({ id: x.id, lat: x.lat, lng: x.lng, tipo: "hogar" as const, titulo: `Hogar ${x.codigo}`, detalle: `${cat.barrio(x.barrioId)} · ${x.integrantes} integrantes` })) : []),
    ...(verReportes
      ? r.map((x) => ({
          id: x.id,
          lat: x.lat,
          lng: x.lng,
          tipo: "reporte" as const,
          titulo: `Reporte ${x.radicado}`,
          detalle: `${cat.tipoRiesgo(x.tipoRiesgoId)} · ${ESTADOS_REPORTE.find((e) => e.id === x.estado)?.nombre} · ${cat.barrio(x.barrioId)}`,
          precisa: !!x.ubicacionPrecisa,
          href: `/admin/reportes?id=${x.id}`,
        }))
      : []),
  ];

  const ranking = cat.comunas
    .map((c) => ({
      id: c.id,
      lat: c.lat,
      lng: c.lng,
      label: c.nombre,
      hogares: (verHogares ? h : []).filter((x) => x.comunaId === c.id).length,
      reportes: (verReportes ? r : []).filter((x) => x.comunaId === c.id).length,
    }))
    .map((c) => ({ ...c, value: c.hogares + c.reportes }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <div>
      <PageHeader title="Visor geográfico" description="Ubicación de los reportes ciudadanos y de los hogares caracterizados." />
      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-2 sm:flex-row">
            <FilterSelect label="Todas las comunas" value={comuna} onChange={setComuna} options={cat.comunas.map((c) => ({ value: c.id, label: c.nombre }))} />
            <FilterSelect label="Todas las categorías de riesgo" value={tipoRiesgo} onChange={setTipoRiesgo} options={cat.tiposRiesgo.map((t) => ({ value: t.id, label: t.nombre }))} />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 lg:ml-auto">
            <Checkbox checked={verHogares} onChange={(e) => setVerHogares(e.target.checked)} label={<span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#3366CC]" /> Hogares ({h.length})</span>} />
            <Checkbox checked={verReportes} onChange={(e) => setVerReportes(e.target.checked)} label={<span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#DA291C]" /> Reportes ({r.length})</span>} />
            <Checkbox checked={verConcentracion} onChange={(e) => setVerConcentracion(e.target.checked)} label="Concentración por comuna" />
          </div>
        </div>
        <div className="grid lg:grid-cols-[1fr_300px]">
          <div className="h-[460px] lg:h-[600px]">
            <GeoMap points={points} concentration={ranking} showConcentration={verConcentracion} />
          </div>
          <div className="border-t border-line lg:border-l lg:border-t-0">
            <CardHeader title="Indicadores de concentración" description="Comunas con más registros visibles" />
            <ol className="max-h-[520px] divide-y divide-line overflow-y-auto">
              {ranking.length === 0 && <li className="p-5 text-sm text-ink-muted">No hay registros con los filtros actuales.</li>}
              {ranking.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="tabular w-5 text-xs text-ink-faint">{i + 1}</span>
                  <span className="flex-1 font-medium">{c.label}</span>
                  <span className="tabular text-xs text-ink-muted">{c.hogares} h · {c.reportes} r</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Card>
      <Notice className="mt-4">
        Los reportes con punto sólido tienen la ubicación que compartió el ciudadano desde su celular. Los de borde punteado no la compartieron y se muestran en el centro de su comuna. Haz clic en un punto para abrir el reporte.
      </Notice>
    </div>
  );
}
