import { Flame, HeartHandshake, Phone, ShieldPlus, Siren, Users } from "lucide-react";
import { Notice } from "@/components/ui/primitives";

const LINEAS = [
  { nombre: "Línea única de emergencias", numero: "123", detalle: "Policía, ambulancias, bomberos y atención de emergencias.", icon: Siren, destacado: true },
  { nombre: "Bomberos", numero: "119", detalle: "Incendios, rescates y materiales peligrosos.", icon: Flame },
  { nombre: "Cruz Roja", numero: "132", detalle: "Atención prehospitalaria y apoyo humanitario.", icon: ShieldPlus },
  { nombre: "Defensa Civil", numero: "144", detalle: "Apoyo en búsqueda, rescate y emergencias.", icon: Users },
  { nombre: "Línea 106", numero: "106", detalle: "Escucha y orientación en salud mental.", icon: HeartHandshake },
];

export default function EmergenciasPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Directorio de emergencias</h1>
      <p className="mt-1 text-sm text-ink-muted">Toque un número para llamar desde su celular.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {LINEAS.map((l) => (
          <a
            key={l.numero}
            href={`tel:${l.numero}`}
            className={
              l.destacado
                ? "flex items-center gap-4 rounded-card bg-peligro p-5 text-white sm:col-span-2"
                : "flex items-center gap-4 rounded-card border border-line bg-white p-5 hover:border-brand/30"
            }
          >
            <div className={l.destacado ? "grid size-12 place-items-center rounded-xl bg-white/15" : "grid size-12 place-items-center rounded-xl bg-brand-soft text-brand"}>
              <l.icon className="size-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className={l.destacado ? "font-semibold text-white" : "font-semibold"}>{l.nombre}</p>
              <p className={l.destacado ? "text-sm text-white/80" : "text-sm text-ink-muted"}>{l.detalle}</p>
            </div>
            <div className="text-right">
              <p className="tabular text-2xl font-extrabold">{l.numero}</p>
              <p className={l.destacado ? "inline-flex items-center gap-1 text-xs text-white/85" : "inline-flex items-center gap-1 text-xs text-brand"}>
                <Phone className="size-3" /> Llamar
              </p>
            </div>
          </a>
        ))}
      </div>

      <Notice className="mt-6">Verifique periódicamente los números vigentes en los canales oficiales del Distrito y de cada entidad. Este directorio es de demostración.</Notice>
    </div>
  );
}
