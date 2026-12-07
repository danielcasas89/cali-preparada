"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Paleta validada (contraste y separación para daltonismo) sobre fondo blanco
export const SERIE = { a: "#3366CC", b: "#009639" };

const axis = { fontSize: 11, fill: "#5B6B7F" };
const grid = <CartesianGrid stroke="#E3E8EE" strokeDasharray="0" vertical={false} />;

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-pop">
      <p className="mb-1 font-semibold text-ink">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-ink-muted">
          <span className="size-2 rounded-sm" style={{ background: p.color }} />
          {p.name}: <span className="tabular font-semibold text-ink">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

/** Barras verticales de una serie */
export function SimpleBarChart<T extends object>({ data, x, y, name, height = 260 }: { data: T[]; x: string; y: string; name: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        {grid}
        <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={{ stroke: "#E3E8EE" }} interval={0} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(51,102,204,0.06)" }} />
        <Bar dataKey={y} name={name} fill={SERIE.a} radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Barras agrupadas de dos series */
export function GroupedBarChart<T extends object>({ data, x, series, height = 260 }: { data: T[]; x: string; series: { key: string; name: string; color: string }[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barGap={2}>
        {grid}
        <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={{ stroke: "#E3E8EE" }} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(51,102,204,0.06)" }} />
        <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 12, color: "#5B6B7F", paddingTop: 8 }} />
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={18} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Barras horizontales (categorías con nombres largos) */
export function HorizontalBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} className="group">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-ink">{d.label}</span>
            <span className="tabular font-semibold">{d.value}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-slate-100">
            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(d.value / max) * 100}%`, background: SERIE.a }} title={`${d.label}: ${d.value}`} />
          </div>
        </li>
      ))}
    </ul>
  );
}
