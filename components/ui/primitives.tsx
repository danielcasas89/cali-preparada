import { forwardRef, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tono } from "@/lib/data/constants";

/* ---------- Card ---------- */

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-card border border-line bg-white shadow-card", className)} {...props} />;
}

export function CardHeader({ title, description, action, className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-line px-5 py-4", className)}>
      <div className="min-w-0">
        <h3 className="text-[15px] font-bold">{title}</h3>
        {description && <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------- Badge ---------- */

const TONOS: Record<Tono, string> = {
  info: "bg-sky-50 text-sky-800 ring-sky-200",
  alerta: "bg-alerta-soft text-alerta ring-amber-200",
  brand: "bg-brand-soft text-brand ring-brand/15",
  violeta: "bg-violet-50 text-violet-800 ring-violet-200",
  exito: "bg-guadua-soft text-guadua-dark ring-emerald-200",
  neutro: "bg-slate-100 text-slate-600 ring-slate-200",
  peligro: "bg-peligro-soft text-peligro ring-red-200",
};

export function Badge({ tono = "neutro", children, className }: { tono?: Tono; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", TONOS[tono], className)}>
      {children}
    </span>
  );
}

/* ---------- Form controls ---------- */

const control =
  "w-full rounded-lg border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:bg-fog disabled:text-ink-muted aria-[invalid=true]:border-peligro";

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%235B6B7F' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn(control, "h-10", className)} {...p} />
));
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn(control, "min-h-[96px] py-2.5 leading-relaxed", className)} {...p} />
));
Textarea.displayName = "Textarea";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, style, ...p }, ref) => (
  <select
    ref={ref}
    className={cn(control, "h-10 appearance-none bg-no-repeat pr-9", className)}
    style={{ backgroundImage: CHEVRON, backgroundSize: "14px", backgroundPosition: "right 12px center", ...style }}
    {...p}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export function Field({ label, error, hint, required, children, className, htmlFor }: { label: ReactNode; error?: string; hint?: ReactNode; required?: boolean; children: ReactNode; className?: string; htmlFor?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-peligro" aria-hidden>*</span>}
      </label>
      {children}
      {error ? <p className="text-xs text-peligro" role="alert">{error}</p> : hint ? <p className="text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; description?: ReactNode }>(
  ({ label, description, className, ...p }, ref) => (
    <label className={cn("flex cursor-pointer items-start gap-3 text-sm", className)}>
      <input ref={ref} type="checkbox" className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded border-line accent-[rgb(var(--brand))]" {...p} />
      <span>
        <span className="text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ink-muted">{description}</span>}
      </span>
    </label>
  ),
);
Checkbox.displayName = "Checkbox";

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors disabled:opacity-50", checked ? "bg-guadua" : "bg-slate-300")}
    >
      <span className={cn("inline-block size-[18px] rounded-full bg-white shadow transition-transform", checked ? "translate-x-[19px]" : "translate-x-[3px]")} />
    </button>
  );
}

/* ---------- Progress ---------- */

export function Progress({ value, tono = "brand", className, label }: { value: number; tono?: "brand" | "guadua" | "alerta"; className?: string; label?: string }) {
  const color = tono === "guadua" ? "bg-guadua" : tono === "alerta" ? "bg-alerta" : "bg-brand";
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-100", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

/* ---------- Avisos ---------- */

export function Notice({ tono = "info", title, children, className }: { tono?: "info" | "alerta" | "peligro"; title?: ReactNode; children: ReactNode; className?: string }) {
  const styles = {
    info: "border-sky-200 bg-sky-50 text-sky-900",
    alerta: "border-amber-200 bg-alerta-soft text-amber-900",
    peligro: "border-red-200 bg-peligro-soft text-red-900",
  }[tono];
  const Icon = tono === "peligro" ? ShieldAlert : tono === "alerta" ? AlertTriangle : Info;
  return (
    <div className={cn("flex gap-3 rounded-card border p-4 text-[13px] leading-relaxed", styles, className)}>
      <Icon className="mt-0.5 size-[18px] shrink-0" aria-hidden />
      <div>
        {title && <p className="mb-0.5 font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

/* ---------- Estados ---------- */

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && <div className="mb-3 grid size-12 place-items-center rounded-full bg-fog text-ink-muted [&_svg]:size-6">{icon}</div>}
      <p className="font-semibold">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-slate-200/70", className)} />;
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[22px] font-extrabold leading-tight sm:text-[26px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function DefinitionList({ items, className }: { items: [ReactNode, ReactNode][]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-3 sm:grid-cols-2", className)}>
      {items.map(([k, v], i) => (
        <div key={i}>
          <dt className="text-xs text-ink-muted">{k}</dt>
          <dd className="mt-0.5 text-sm font-medium">{v || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
