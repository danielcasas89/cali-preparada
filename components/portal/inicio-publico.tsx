"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Backpack, ClipboardList, ListChecks, Megaphone, ShieldCheck, TriangleAlert, UserPlus } from "lucide-react";
import { Card, Notice } from "@/components/ui/primitives";
import { AvisoRumores, LineasEmergencia, SkylineCali, TresPasos } from "@/components/portal/campana";
import { RegistroForm } from "@/components/portal/registro-form";
import { useCollection } from "@/lib/hooks/use-data";
import { comunicadosVisibles } from "@/lib/services/portal-helpers";
import { AVISO_RUFE, CATEGORIAS_COMUNICADO } from "@/lib/data/constants";
import { cn, formatDate } from "@/lib/utils";

const CON_CUENTA = [
  { icon: TriangleAlert, titulo: "Reportar una emergencia", texto: "Avísanos de grietas, muros en peligro, postes caídos o fugas de gas y agua en tu barrio.", tono: "bg-peligro-soft text-peligro" },
  { icon: ClipboardList, titulo: "Responder la encuesta", texto: "Ayúdanos a planear talleres, kits y visitas en tu comuna. Muy pronto.", tono: "bg-brand-soft text-brand" },
  { icon: ListChecks, titulo: "Seguir tus reportes", texto: "Mira en qué estado está cada reporte: recibido, validado, en gestión o cerrado.", tono: "bg-brand-soft text-brand" },
  { icon: Backpack, titulo: "Preparar tu hogar", texto: "Arma tu plan familiar y revisa qué le falta a tu maleta de emergencia.", tono: "bg-brand-soft text-brand" },
];

const MITOS = [
  { mito: "«Los sismos se pueden predecir»", verdad: "Nadie puede anunciar la fecha ni la hora. Si un mensaje lo anuncia, es falso." },
  { mito: "«Hay que pararse bajo el marco de la puerta»", verdad: "El marco no protege de lo que cae. Es mejor una mesa firme." },
];

const MOMENTOS = [
  {
    titulo: "Antes",
    color: "border-t-brand",
    puntos: ["Acuerda con tu familia un punto de encuentro", "Ten lista una maleta con agua, linterna, botiquín y documentos", "Asegura a la pared los muebles altos y objetos pesados", "Identifica las salidas de tu casa y de tu trabajo"],
  },
  {
    titulo: "Durante",
    color: "border-t-peligro",
    puntos: ["Agáchate, cúbrete y sujétate bajo una mesa firme", "Aléjate de ventanas, vidrios y objetos que puedan caer", "No uses el ascensor ni salgas corriendo por las escaleras", "Si estás en la calle, aléjate de postes, muros y cables"],
  },
  {
    titulo: "Después",
    color: "border-t-guadua",
    puntos: ["Revisa si hay personas heridas y pide ayuda al 123", "Sal con calma hacia tu punto de encuentro", "Si huele a gas, no enciendas luces ni fósforos", "Infórmate solo por canales oficiales"],
  },
];

export function InicioPublico() {
  const router = useRouter();
  const { data: comunicados } = useCollection("comunicados");
  const avisos = comunicadosVisibles(comunicados).slice(0, 3);

  return (
    <div className="space-y-12 sm:space-y-14">
      <div className="space-y-4">
      {/* Portada: base azul institucional con la silueta de Cali y los tres pasos de la campaña */}
      <section className="relative overflow-hidden rounded-3xl bg-brand text-white">
        <SkylineCali className="absolute inset-x-0 bottom-0 h-16 w-full sm:h-[120px]" />
        <div className="relative grid gap-6 p-5 pb-20 sm:gap-8 sm:p-10 sm:pb-32 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-sky-200 sm:text-xs">Programa de preparación ante sismos</p>
            <h1 className="mt-2 text-[23px] font-extrabold leading-tight text-white sm:mt-3 sm:text-[40px]">Cali se prepara para responder ante un sismo</h1>
            <p className="mt-4 hidden max-w-xl text-base leading-relaxed text-white/90 sm:block">
              Aquí encuentras qué hacer antes, durante y después de un sismo, los comunicados del programa y, con tu cuenta, un canal directo para reportar emergencias en tu barrio.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:mt-7 sm:flex-row">
              <a href="#registro" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-bold text-brand transition-colors hover:bg-brand-soft">
                <UserPlus className="size-5" /> Crear mi cuenta
              </a>
              <Link href="/portal-ciudadano/ingresar" className="hidden h-12 items-center justify-center gap-2 rounded-xl px-6 font-bold text-white ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10 sm:inline-flex">
                Ya tengo cuenta
              </Link>
            </div>
          </div>
          <TresPasos className="hidden lg:block" />
        </div>
      </section>

      {/* En celular y tableta los tres pasos van debajo de la portada */}
      <TresPasos className="border border-line lg:hidden" />

      <LineasEmergencia />
      <Link href="/portal-ciudadano/verificar-encuestador" className="flex items-center gap-3.5 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-brand/30 sm:px-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><ShieldCheck className="size-6" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-extrabold">¿Te llamaron para una encuesta?</span>
          <span className="block text-[13px] text-ink-muted">Verifica que el encuestador hace parte del equipo de Cali Preparada.</span>
        </span>
        <span className="hidden items-center gap-1 text-sm font-bold text-brand sm:flex">Verificar <ArrowRight className="size-4" /></span>
        <ArrowRight className="size-5 shrink-0 text-brand sm:hidden" />
      </Link>
      </div>

      {/* Qué hacer */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-extrabold sm:text-2xl">Qué hacer ante un sismo</h2>
          <Link href="/portal-ciudadano/aprende" className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline">Ver todas las guías <ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {MOMENTOS.map((m) => (
            <Card key={m.titulo} className={cn("rounded-2xl border-t-4 p-5", m.color)}>
              <h3 className="text-lg font-extrabold">{m.titulo}</h3>
              <ul className="mt-3 space-y-2.5">
                {m.puntos.map((pt) => (
                  <li key={pt} className="flex gap-2.5 text-sm leading-relaxed">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ink-faint" /> {pt}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      {/* Con tu cuenta */}
      <section>
        <h2 className="text-xl font-extrabold sm:text-2xl">Con tu cuenta puedes</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CON_CUENTA.map((c) => (
            <Card key={c.titulo} className="rounded-2xl p-5">
              <span className={cn("grid size-12 place-items-center rounded-xl", c.tono)}><c.icon className="size-6" /></span>
              <h3 className="mt-4 font-extrabold">{c.titulo}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{c.texto}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Mitos y comunicados */}
      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Últimos comunicados</h2>
            <Link href="/portal-ciudadano/comunicados" className="text-sm font-bold text-brand hover:underline">Ver todos</Link>
          </div>
          <ul className="mt-2 divide-y divide-line">
            {avisos.map((c) => (
              <li key={c.id} className="flex gap-3 py-3.5">
                <Megaphone className="mt-0.5 size-5 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-xs text-ink-muted">{formatDate(c.fechaPublicacion)} · {CATEGORIAS_COMUNICADO.find((x) => x.id === c.categoria)?.nombre}</p>
                  <p className="mt-0.5 font-bold leading-snug">{c.titulo}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{c.mensaje}</p>
                </div>
              </li>
            ))}
            {avisos.length === 0 && <li className="py-4 text-sm text-ink-muted">No hay comunicados publicados.</li>}
          </ul>
        </Card>
        <Card className="rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Mitos y verdades</h2>
            <Link href="/portal-ciudadano/aprende?momento=mitos" className="text-sm font-bold text-brand hover:underline">Ver todos</Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {MITOS.map((m) => (
              <div key={m.mito} className="rounded-xl bg-fog px-3.5 py-3">
                <p className="text-sm font-bold"><span className="text-[#A3160F]">Mito:</span> {m.mito}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink/85"><b className="text-guadua-dark">Verdad:</b> {m.verdad}</p>
              </div>
            ))}
          </div>
          <AvisoRumores className="mt-3" />
        </Card>
      </section>

      {/* Registro */}
      <section id="registro" className="scroll-mt-24 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <h2 className="text-xl font-extrabold sm:text-2xl">Crea tu cuenta</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">Es gratis y toma unos 3 minutos. Recibes un número de 3 cifras que juega en el sorteo con la Lotería del Valle, y podrás reportar emergencias.</p>
          <ol className="mt-5 space-y-3">
            {["Completa tus datos y crea tu contraseña", "Autoriza el tratamiento de tus datos", "¡Listo! Recibes tu número para el sorteo"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-sm font-semibold">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">{i + 1}</span> {t}
              </li>
            ))}
          </ol>
          <Notice tono="alerta" className="mt-6">{AVISO_RUFE}</Notice>
          <p className="mt-4 text-sm text-ink-muted">
            ¿Ya tienes cuenta? <Link href="/portal-ciudadano/ingresar" className="font-semibold text-brand underline">Ingresa aquí</Link>
          </p>
        </div>
        <RegistroForm onRegistrado={() => { window.scrollTo({ top: 0, behavior: "smooth" }); router.refresh(); }} />
      </section>
    </div>
  );
}
