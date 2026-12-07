import { Notice } from "@/components/ui/primitives";

export const metadata = { title: "Tratamiento de datos personales" };

const SECCIONES: [string, string][] = [
  ["Marco normativo", "La Ley Estatutaria 1581 de 2012 y sus decretos reglamentarios establecen las disposiciones generales para la protección de datos personales en Colombia, incluidos los principios de legalidad, finalidad, libertad, veracidad, transparencia, acceso y circulación restringida, seguridad y confidencialidad."],
  ["Finalidad", "Los datos se usarían para acompañar la preparación de los hogares ante sismos: caracterización, seguimiento de planes familiares, gestión de reportes ciudadanos, convocatoria a actividades y envío de información de prevención."],
  ["Autorización", "El tratamiento requiere la autorización previa, expresa e informada del titular. En la plataforma se solicita al momento del registro y en cada encuesta de caracterización."],
  ["Derechos del titular", "Conocer, actualizar y rectificar sus datos; solicitar prueba de la autorización; ser informado sobre el uso dado a sus datos; presentar quejas ante la Superintendencia de Industria y Comercio; revocar la autorización y solicitar la supresión cuando proceda."],
  ["Datos sensibles", "Información sobre salud, discapacidad o condiciones de vulnerabilidad se considera sensible. Su suministro es facultativo y su tratamiento debe contar con autorización explícita y medidas reforzadas."],
  ["Responsable", "En una versión productiva, la política debe identificar a la entidad responsable y a los encargados del tratamiento, así como los canales para ejercer los derechos."],
];

export default function PrivacidadPage() {
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Tratamiento de datos personales</h1>
      <p className="mt-2 text-ink-muted">Texto informativo de demostración sobre la protección de datos personales en CALI PREPARADA.</p>
      <Notice tono="alerta" className="mt-5">
        Este es un entorno de demostración. No ingrese datos reales. La política definitiva debe ser elaborada y aprobada por la entidad responsable antes de operar con información de ciudadanos.
      </Notice>
      <div className="mt-8 space-y-7">
        {SECCIONES.map(([t, d]) => (
          <section key={t}>
            <h2 className="text-lg font-semibold">{t}</h2>
            <p className="mt-1.5 leading-relaxed text-ink-muted">{d}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
