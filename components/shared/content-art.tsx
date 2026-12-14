import {
  Activity,
  CircleHelp,
  Globe,
  LifeBuoy,
  Backpack,
  BookOpen,
  HandHeart,
  HeartPulse,
  Home,
  Phone,
  ShieldHalf,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ART: Record<string, { icon: LucideIcon; bg: string; fg: string }> = {
  "conocer-riesgo": { icon: Globe, bg: "bg-[#EEF1F4]", fg: "text-ink-muted" },
  "despues-sismo": { icon: LifeBuoy, bg: "bg-[#E6F4EC]", fg: "text-guadua-dark" },
  mitos: { icon: CircleHelp, bg: "bg-[#FDF3E2]", fg: "text-alerta" },
  "antes-durante-despues": { icon: Activity, bg: "bg-[#E8EEF5]", fg: "text-brand" },
  protegerse: { icon: ShieldHalf, bg: "bg-[#E6F4EC]", fg: "text-guadua-dark" },
  "riesgos-vivienda": { icon: Home, bg: "bg-[#FDF3E2]", fg: "text-alerta" },
  "plan-familiar": { icon: Users, bg: "bg-[#EEF0FB]", fg: "text-indigo-700" },
  maleta: { icon: Backpack, bg: "bg-[#E6F4EC]", fg: "text-guadua-dark" },
  "primeros-auxilios": { icon: HeartPulse, bg: "bg-[#FCEBE8]", fg: "text-peligro" },
  "cuidado-emocional": { icon: HandHeart, bg: "bg-[#F5ECF7]", fg: "text-fuchsia-800" },
  "poblacion-prioritaria": { icon: UsersRound, bg: "bg-[#E8F3F7]", fg: "text-sky-800" },
  "organizacion-comunitaria": { icon: Users, bg: "bg-[#EEF3E6]", fg: "text-lime-800" },
  "lineas-emergencia": { icon: Phone, bg: "bg-[#FCEBE8]", fg: "text-peligro" },
};

/** Ilustración por categoría cuando el contenido no tiene imagen propia */
export function ContentArt({ categoriaId, imagen, className, alt }: { categoriaId: string; imagen?: string; className?: string; alt?: string }) {
  if (imagen) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imagen} alt={alt ?? ""} className={cn("w-full object-cover", className)} />;
  }
  const art = ART[categoriaId] ?? { icon: BookOpen, bg: "bg-fog", fg: "text-ink-muted" };
  const Icon = art.icon;
  return (
    <div className={cn("relative grid w-full place-items-center overflow-hidden", art.bg, className)} aria-hidden>
      <svg className={cn("absolute inset-x-0 bottom-3 h-8 w-full opacity-25", art.fg)} viewBox="0 0 200 30" preserveAspectRatio="none">
        <path d="M0 15h40l6-10 8 20 7-14 5 8h134" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <Icon className={cn("relative size-10", art.fg)} strokeWidth={1.6} />
    </div>
  );
}
