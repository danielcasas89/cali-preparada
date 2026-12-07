"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Boxes, Check, Minus, Pencil, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, DefinitionList, EmptyState } from "@/components/ui/primitives";
import { EstadoHogarBadge, EstadoKitBadge } from "@/components/shared/status";
import { useFeedback } from "@/components/providers/feedback-provider";
import { useCatalogos, useCollection, useSesion } from "@/lib/hooks/use-data";
import { eliminarHogar } from "@/lib/services/gestion";
import { INSCRIPCION, NIVELES_DANO, RESIDENCIA } from "@/lib/data/constants";
import { formatDate, formatDateTime } from "@/lib/utils";

const SiNo = ({ v }: { v: boolean }) =>
  v ? <span className="inline-flex items-center gap-1 text-guadua-dark"><Check className="size-4" /> Sí</span> : <span className="inline-flex items-center gap-1 text-ink-muted"><Minus className="size-4" /> No</span>;

export default function HogarDetalle() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const cat = useCatalogos();
  const { toast, confirm } = useFeedback();
  const { puedeEditar } = useSesion();
  const { data: hogares, loading } = useCollection("hogares");
  const { data: kits } = useCollection("kits");
  const h = hogares.find((x) => x.id === id);

  if (loading) return null;
  if (!h) return <Card><EmptyState title="Hogar no encontrado" action={<Link href="/admin/hogares" className={buttonVariants({ variant: "outline" })}>Volver</Link>} /></Card>;

  const kit = kits.find((k) => k.hogarId === h.id && k.estado !== "disponible");
  const eliminar = async () => {
    if (!(await confirm({ titulo: `Eliminar ${h.codigo}`, mensaje: "Se eliminará el registro de caracterización de este hogar. Esta acción no se puede deshacer.", confirmar: "Eliminar", peligro: true }))) return;
    try {
      await eliminarHogar(h.id);
      toast("exito", "Hogar eliminado");
      router.push("/admin/hogares");
    } catch (e) {
      toast("error", "No se pudo eliminar", (e as Error).message);
    }
  };

  return (
    <div>
      <Link href="/admin/hogares" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="size-4" /> Hogares</Link>
      <div className="mb-6 mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{h.jefeHogar}</h1>
            <EstadoHogarBadge estado={h.estado} />
          </div>
          <p className="tabular mt-1 text-sm text-ink-muted">{h.codigo} · {cat.barrio(h.barrioId)}, {cat.comuna(h.comunaId)} · Encuesta del {formatDate(h.fechaEncuesta)}</p>
        </div>
        {puedeEditar("hogares") && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={eliminar}><Trash2 /> Eliminar</Button>
            <Link href={`/admin/hogares/${h.id}/editar`} className={buttonVariants()}><Pencil /> Editar encuesta</Link>
          </div>
        )}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card>
            <CardHeader title="A. Identificación y ubicación" />
            <DefinitionList className="p-5" items={[
              ["Documento", h.documento], ["Teléfono", h.telefono], ["Comuna", cat.comuna(h.comunaId)], ["Barrio", cat.barrio(h.barrioId)],
              ["Dirección", h.direccion], ["Tipo de vivienda", cat.tipoVivienda(h.tipoViviendaId)],
            ]} />
          </Card>
          <Card>
            <CardHeader title="B. Composición del hogar" />
            <div className="grid grid-cols-3 gap-px bg-line sm:grid-cols-6">
              {[["Integrantes", h.integrantes], ["Niños y niñas", h.ninos], ["Personas mayores", h.mayores], ["Con discapacidad", h.discapacidad], ["Gestantes", h.gestantes], ["Cuidado permanente", h.cuidadoPermanente]].map(([l, v]) => (
                <div key={l as string} className="bg-white p-4">
                  <p className="tabular text-xl font-bold">{v}</p>
                  <p className="text-xs text-ink-muted">{l}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title="C. Afectación por el sismo" />
            <DefinitionList className="p-5" items={[
              ["Daños en la vivienda", NIVELES_DANO.find((n) => n.id === h.danos)?.nombre], ["Concepto técnico", <SiNo key="ct" v={h.conceptoTecnico} />],
              ["Evacuación", <SiNo key="ev" v={h.evacuacion} />], ["Residencia actual", RESIDENCIA.find((r) => r.id === h.residenciaActual)?.nombre],
              ["Inscripción RUFE / RUD", INSCRIPCION.find((r) => r.id === h.inscripcionRegistro)?.nombre],
            ]} />
          </Card>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader title="D. Preparación" />
              <DefinitionList className="p-5" items={[
                ["Plan familiar", <SiNo key="1" v={h.tienePlan} />], ["Punto de encuentro", <SiNo key="2" v={h.tienePuntoEncuentro} />],
                ["Maleta de emergencia", <SiNo key="3" v={h.tieneMaleta} />], ["Conoce rutas", <SiNo key="4" v={h.conoceRutas} />],
                ["Conoce líneas de emergencia", <SiNo key="5" v={h.conoceLineas} />],
              ]} />
            </Card>
            <Card>
              <CardHeader title="F. Información y comunicación" />
              <DefinitionList className="p-5" items={[
                ["Medios de información", h.mediosInformacion.join(", ")], ["Teléfono inteligente", <SiNo key="a" v={h.telefonoInteligente} />],
                ["Acceso a internet", <SiNo key="b" v={h.accesoInternet} />],
              ]} />
            </Card>
          </div>
          <Card>
            <CardHeader title="E. Conocimientos y conductas" />
            <DefinitionList className="p-5" items={[["Durante el sismo", h.conductaDurante], ["Ante un nuevo sismo", h.conductaFutura]]} />
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title="G. Necesidades de apoyo" />
            <DefinitionList className="p-5 sm:grid-cols-1" items={[
              ["Apoyo psicosocial", <SiNo key="a" v={h.apoyoPsicosocial} />], ["Ayudas técnicas", <SiNo key="b" v={h.ayudasTecnicas} />],
              ["Orientación sobre vivienda", <SiNo key="c" v={h.orientacionVivienda} />],
            ]} />
          </Card>
          <Card>
            <CardHeader title="H. Autorización" />
            <DefinitionList className="p-5 sm:grid-cols-1" items={[
              ["Consentimiento informado", <SiNo key="a" v={h.consentimiento} />], ["Tratamiento de datos", <SiNo key="b" v={h.autorizaDatos} />],
              ["Encuestador", h.encuestador], ["Última actualización", formatDateTime(h.actualizado)],
            ]} />
          </Card>
          <Card>
            <CardHeader title="Kit físico de emergencia" />
            <div className="p-5 text-sm">
              {kit ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="tabular font-semibold">{kit.codigo}</p>
                    <p className="text-xs text-ink-muted">{kit.fechaEntrega ? `Entregado el ${formatDate(kit.fechaEntrega)}` : "Pendiente de entrega"}</p>
                  </div>
                  <EstadoKitBadge estado={kit.estado} />
                </div>
              ) : (
                <div className="flex items-center gap-3 text-ink-muted"><Boxes className="size-5" /> Sin kit asignado.</div>
              )}
              <Link href="/admin/kits" className="mt-3 inline-block text-sm font-medium text-brand hover:underline">Gestionar kits</Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
