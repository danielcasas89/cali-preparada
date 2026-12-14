"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from "react-leaflet";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  tipo: "hogar" | "reporte";
  titulo: string;
  detalle: string;
  /** false: ubicación aproximada (centro de la comuna) */
  precisa?: boolean;
  /** Enlace para abrir el registro */
  href?: string;
}

export interface ConcentrationPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  value: number;
}

const COLORS = { hogar: "#3366CC", reporte: "#DA291C" };

/**
 * Mapa base con teselas públicas de CARTO/OpenStreetMap (sin API key).
 * Los puntos sin ubicación precisa se dibujan con borde punteado en el centro de su comuna.
 */
export default function GeoMap({ points, concentration, showConcentration }: { points: MapPoint[]; concentration: ConcentrationPoint[]; showConcentration: boolean }) {
  const max = Math.max(1, ...concentration.map((c) => c.value));
  return (
    <MapContainer center={[3.43, -76.52]} zoom={12} scrollWheelZoom className="h-full w-full" attributionControl>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {showConcentration &&
        concentration.map((c) => (
          <CircleMarker
            key={`c-${c.id}`}
            center={[c.lat, c.lng]}
            radius={10 + (c.value / max) * 30}
            pathOptions={{ color: "#3366CC", weight: 1, fillColor: "#3366CC", fillOpacity: 0.12 + (c.value / max) * 0.25 }}
          >
            <Tooltip direction="top">{c.label}: {c.value} registros</Tooltip>
          </CircleMarker>
        ))}
      {points.map((p) => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={p.tipo === "reporte" ? 7 : 5}
          pathOptions={
            p.precisa === false
              ? { color: COLORS[p.tipo], weight: 2, dashArray: "3 3", fillColor: COLORS[p.tipo], fillOpacity: 0.35 }
              : { color: "#FFFFFF", weight: 2, fillColor: COLORS[p.tipo], fillOpacity: 0.95 }
          }
        >
          <Tooltip direction="top">
            <strong>{p.titulo}</strong>
            <br />
            {p.detalle}
            {p.precisa !== undefined && (
              <>
                <br />
                <em>{p.precisa ? "Ubicación del celular" : "Aproximada: centro de la comuna"}</em>
              </>
            )}
          </Tooltip>
          {p.href && (
            <Popup>
              <strong>{p.titulo}</strong>
              <br />
              {p.detalle}
              <br />
              <a href={p.href}>Abrir reporte →</a>
            </Popup>
          )}
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
