"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  tipo: "hogar" | "reporte";
  titulo: string;
  detalle: string;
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
 * Las ubicaciones son aproximaciones ficticias alrededor del centroide de cada comuna.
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
          pathOptions={{ color: "#FFFFFF", weight: 2, fillColor: COLORS[p.tipo], fillOpacity: 0.95 }}
        >
          <Tooltip direction="top">
            <strong>{p.titulo}</strong>
            <br />
            {p.detalle}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
