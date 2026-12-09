"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Backpack, ClipboardList, ListChecks, Megaphone, Phone, ShieldCheck, TriangleAlert, UserPlus } from "lucide-react";
import { Card, Notice } from "@/components/ui/primitives";
import { ContentArt } from "@/components/shared/content-art";
import { RegistroForm } from "@/components/portal/registro-form";
import { useCollection } from "@/lib/hooks/use-data";
import { comunicadosVisibles } from "@/lib/services/portal-helpers";
import { AVISO_RUFE, CATEGORIAS_COMUNICADO, METAS } from "@/lib/data/constants";
import { cn, formatDate, formatNumber } from "@/lib/utils";

const CON_CUENTA = [
  { icon: TriangleAlert, titulo: "Reportar una emergencia", texto: "Avise sobre grietas, muros en peligro, postes caídos o fugas de gas y agua en su barrio.", tono: "bg-peligro-soft text-peligro" },
  { icon: ClipboardList, titulo: "Responder la encuesta", texto: "Ayude a planear talleres, kits y visitas en su comuna. Disponible muy pronto.", tono: "bg-oro-soft text-alerta" },
  { icon: ListChecks, titulo: "Seguir sus reportes", texto: "Vea en qué estado está cada reporte: recibido, validado, en gestión o cerrado.", tono: "bg-brand-soft text-brand" },
  { icon: Backpack, titulo: "Preparar su hogar", texto: "Arme el plan familiar y revise qué le falta a su maleta de emergencia.", tono: "bg-guadua-soft text-guadua-dark" },
];

const MOMENTOS = [
  {
    titulo: "Antes",
    color: "border-t-brand",
    puntos: ["Acuerde con su familia un punto de encuentro", "Tenga lista una maleta con agua, linterna, botiquín y documentos", "Asegure a la pared muebles altos y objetos pesados", "Identifique las salidas de su casa y de su trabajo"],
  },
  {
    titulo: "Durante",
    color: "border-t-peligro",
    puntos: ["Agáchese, cúbrase y sujétese bajo una mesa firme", "Aléjese de ventanas, vidrios y objetos que puedan caer", "No use ascensores ni salga corriendo por escaleras", "Si está en la calle, aléjese de postes, muros y cables"],
  },
  {
    titulo: "Después",
    color: "border-t-guadua",
    puntos: ["Revise si hay personas heridas y pida ayuda al 123", "Salga con calma hacia su punto de encuentro", "Si huele a gas, no encienda luces ni fósforos", "Infórmese solo por canales oficiales"],
  },
];

export function InicioPublico() {
  const router = useRouter();
  const { data: comunicados } = useCollection("comunicados");
  const { data: contenidos } = useCollection("contenidos");
  const avisos = comunicadosVisibles(comunicados).slice(0, 3);
  const guias = contenidos.filter((c) => c.publicado).slice(0, 3);

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Portada */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-deep text-white">
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-sky-200">Programa de preparación ante sismos</p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-[42px]">Cali se prepara para responder ante un sismo</h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/90 sm:text-base">
              Aquí encuentra qué hacer antes, durante y después de un sismo, los comunicados del programa y, con su cuenta, un canal directo para reportar emergencias en su barrio.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#registro" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-bold text-brand transition-colors hover:bg-brand-soft">
                <UserPlus className="size-5" /> Crear mi cuenta
              </a>
              <Link href="/portal-ciudadano/ingresar" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 font-bold text-white ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10">
                Ya tengo cuenta
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            {[
              { valor: formatNumber(METAS.hogares), texto: "hogares acompañados" },
              { valor: formatNumber(METAS.capacitados), texto: "personas en talleres" },
              { valor: "22", texto: "comunas de Cali" },
            ].map((m) => (
              <div key={m.texto} className="rounded-2xl bg-white/10 p-3 ring-1 ring-inset ring-white/15 sm:p-4 lg:flex lg:items-baseline lg:gap-3">
                <p className="tabular text-2xl font-extrabold sm:text-3xl">{m.valor}</p>
                <p className="mt-1 text-[11px] leading-snug text-white/85 sm:text-sm lg:mt-0">{m.texto}</p>
              </div>
            ))}
            <p className="col-span-3 text-[11px] text-white/70 lg:col-span-1">Metas del programa.</p>
          </div>
        </div>
      </section>

      {/* 123 */}
      <a href="tel:123" className="flex items-center gap-4 rounded-2xl border border-peligro/25 bg-peligro-soft px-5 py-4 transition-colors hover:border-peligro/50">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-peligro text-white"><Phone className="size-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-extrabold text-[#7A1510]">¿Hay peligro inmediato?</span>
          <span className="block text-sm text-[#7A1510]/85">Llame a la línea única de emergencias. Esta plataforma no reemplaza al 123.</span>
        </span>
        <span className="hidden text-2xl font-extrabold text-peligro sm:block">123</span>
      </a>

      {/* Con su cuenta */}
      <section>
        <h2 className="text-xl font-extrabold sm:text-2xl">Con su cuenta puede</h2>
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

      {/* Comunicados y guías */}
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
            <h2 className="font-extrabold">Aprenda en pocos minutos</h2>
            <Link href="/portal-ciudadano/aprende" className="text-sm font-bold text-brand hover:underline">Ver todo</Link>
          </div>
          <div className="mt-4 space-y-3">
            {guias.map((c) => (
              <Link key={c.id} href={`/portal-ciudadano/aprende/${c.id}`} className="flex overflow-hidden rounded-2xl border border-line transition-colors hover:border-brand/30">
                <ContentArt categoriaId={c.categoriaId} imagen={c.imagen} className="h-auto w-24 shrink-0 [&_svg.relative]:size-7" alt={c.titulo} />
                <span className="p-3">
                  <span className="block text-[14px] font-bold leading-snug">{c.titulo}</span>
                  <span className="mt-0.5 line-clamp-2 block text-[13px] text-ink-muted">{c.descripcion}</span>
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </section>

      {/* Registro */}
      <section id="registro" className="scroll-mt-24 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <h2 className="text-xl font-extrabold sm:text-2xl">Cree su cuenta</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">Es gratis y toma unos 3 minutos. Después podrá reportar emergencias y responder la encuesta del programa.</p>
          <ol className="mt-5 space-y-3">
            {["Complete sus datos y su barrio", "Autorice el tratamiento de sus datos", "Listo: entra de inmediato a su cuenta"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-sm font-semibold">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">{i + 1}</span> {t}
              </li>
            ))}
          </ol>
          <Notice tono="alerta" className="mt-6">{AVISO_RUFE}</Notice>
          <p className="mt-4 text-sm text-ink-muted">
            ¿Ya tiene cuenta? <Link href="/portal-ciudadano/ingresar" className="font-semibold text-brand underline">Ingrese aquí</Link>
          </p>
        </div>
        <RegistroForm onRegistrado={() => { window.scrollTo({ top: 0, behavior: "smooth" }); router.refresh(); }} />
      </section>
    </div>
  );
}
