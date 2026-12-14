"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowRight, ChevronLeft, Eye, EyeOff, FileText, Home, Lock, Mail, KeyRound, ShieldCheck } from "lucide-react";
import { AlcaldiaLogo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

const FUNCIONES = [
  { icon: AlertTriangle, texto: "Gestión de reportes ciudadanos" },
  { icon: Home, texto: "Caracterización, actividades y kits" },
  { icon: FileText, texto: "Contenidos, comunicados e informes" },
];

function Formulario() {
  const params = useSearchParams();
  const volver = params.get("volver");
  const destino = volver && volver.startsWith("/admin") ? volver : "/admin";
  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !contrasena) return setError("Ingrese su correo y su contraseña.");
    setEnviando(true);
    try {
      const r = await fetch("/api/funcionarios/ingreso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, contrasena }) });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        setError(d.error ?? "No fue posible ingresar.");
        setEnviando(false);
        return;
      }
      // Navegación completa: descarta la redirección al login que el navegador tenga en caché
      window.location.replace(destino);
    } catch {
      setError("No fue posible conectarse. Revise su conexión e intente de nuevo.");
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} noValidate className="w-full max-w-md rounded-3xl border border-line bg-white p-7 sm:p-9">
      <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><Lock className="size-6" /></span>
      <h2 className="mt-5 text-2xl font-extrabold">Ingresar al panel</h2>
      <p className="mt-1.5 text-sm text-ink-muted">Use la cuenta que le asignó el administrador de la plataforma.</p>

      <label htmlFor="email" className="mt-6 block text-sm font-semibold">Correo institucional</label>
      <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border-[1.5px] border-line px-3.5 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
        <Mail className="size-[18px] text-ink-faint" />
        <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="h-full flex-1 bg-transparent text-[15px] outline-none" placeholder="nombre@corposinergia.co" />
      </div>

      <label htmlFor="contrasena" className="mt-4 block text-sm font-semibold">Contraseña</label>
      <div className="mt-1.5 flex h-12 items-center gap-2.5 rounded-xl border-[1.5px] border-line px-3.5 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
        <KeyRound className="size-[18px] text-ink-faint" />
        <input id="contrasena" type={ver ? "text" : "password"} autoComplete="current-password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} className="h-full flex-1 bg-transparent text-[15px] outline-none" />
        <button type="button" onClick={() => setVer((v) => !v)} className="text-ink-faint hover:text-ink" aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"}>
          {ver ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-peligro-soft px-3.5 py-2.5 text-sm font-medium text-peligro">{error}</p>}

      <Button type="submit" size="lg" loading={enviando} className="mt-6 w-full">Ingresar <ArrowRight /></Button>
      <p className="mt-4 text-center text-sm text-ink-muted">¿Olvidó su contraseña? Solicite el cambio al administrador de la plataforma.</p>

      <p className="mt-6 flex gap-2.5 rounded-xl bg-fog px-3.5 py-3 text-xs leading-relaxed text-ink-muted">
        <ShieldCheck className="size-4 shrink-0" /> Uso exclusivo de funcionarios del programa. Las cuentas las crea el administrador técnico.
      </p>
    </form>
  );
}

export default function IngresoFuncionariosPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,560px)_1fr]">
      <aside className="hidden flex-col bg-gradient-to-br from-brand to-brand-deep p-12 text-white lg:flex">
        <span className="w-fit rounded-2xl bg-white px-5 py-4"><AlcaldiaLogo className="h-28" /></span>
        <p className="mt-12 text-xs font-extrabold uppercase tracking-[0.12em] text-sky-200">Cali Preparada · Panel administrativo</p>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight text-white">Ingreso de funcionarios</h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/85">Uso exclusivo del equipo del programa y de la Secretaría de Gestión del Riesgo. Si es ciudadano, regrese al portal ciudadano.</p>
        <ul className="mt-9 space-y-3.5">
          {FUNCIONES.map((f) => (
            <li key={f.texto} className="flex items-center gap-3 text-[15px]">
              <span className="grid size-9 place-items-center rounded-xl bg-white/10"><f.icon className="size-[18px]" /></span> {f.texto}
            </li>
          ))}
        </ul>
        <p className="mt-auto text-xs text-white/65">Alcaldía de Santiago de Cali · CORPOSINERGIA</p>
      </aside>
      <main className="flex flex-col bg-fog px-5 py-6 sm:px-10">
        <Link href="/portal-ciudadano" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
          <ChevronLeft className="size-4" /> Volver al portal ciudadano
        </Link>
        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <div className="mb-6 text-center lg:hidden">
            <AlcaldiaLogo className="mx-auto h-24" />
            <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Panel administrativo</p>
          </div>
          <Suspense><Formulario /></Suspense>
        </div>
      </main>
    </div>
  );
}
