"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import type { FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { Field, Select } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { useCatalogos } from "@/lib/hooks/use-data";
import { compressImage } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyForm = { comunaId: string; barrioId: string };

/** Selects encadenados de comuna y barrio para formularios con React Hook Form */
export function ComunaBarrioFields({
  register,
  watch,
  setValue,
  errors,
}: {
  register: UseFormRegister<any>;
  watch: UseFormWatch<any>;
  setValue: UseFormSetValue<any>;
  errors: FieldErrors<AnyForm>;
}) {
  const cat = useCatalogos();
  const comunaId = watch("comunaId") as string;
  const barrioId = watch("barrioId") as string;
  const opciones = cat.barriosDe(comunaId);

  // Si el barrio se asignó antes de que existieran sus opciones, se vuelve a aplicar
  useEffect(() => {
    if (barrioId) setValue("barrioId", barrioId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opciones.length, comunaId]);

  return (
    <>
      <Field label="Comuna" required error={errors.comunaId?.message as string} htmlFor="comunaId">
        <Select
          id="comunaId"
          aria-invalid={!!errors.comunaId}
          {...register("comunaId", { onChange: () => setValue("barrioId", "") })}
        >
          <option value="">Seleccione…</option>
          {cat.comunasActivas.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </Select>
      </Field>
      <Field label="Barrio" required error={errors.barrioId?.message as string} htmlFor="barrioId">
        <Select id="barrioId" aria-invalid={!!errors.barrioId} disabled={!comunaId} {...register("barrioId")}>
          <option value="">{comunaId ? "Seleccione…" : "Primero elija la comuna"}</option>
          {opciones.map((b) => (
            <option key={b.id} value={b.id}>{b.nombre}</option>
          ))}
        </Select>
      </Field>
    </>
  );
}

/** Carga de imagen comprimida a dataURL (persistencia local de demostración) */
export function ImageInput({ value, onChange, label = "Fotografía", hint }: { value?: string; onChange: (v?: string) => void; label?: string; hint?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const handle = async (file?: File) => {
    if (!file) return;
    setError(undefined);
    setLoading(true);
    try {
      onChange(await compressImage(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      if (ref.current) ref.current.value = "";
    }
  };

  return (
    <Field label={label} error={error} hint={hint ?? "JPG o PNG. Se reduce automáticamente para guardarla en este navegador."}>
      {value ? (
        <div className="relative overflow-hidden rounded-lg border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Vista previa" className="max-h-56 w-full object-cover" />
          <Button size="sm" variant="outline" className="absolute right-2 top-2" onClick={() => onChange(undefined)}>
            <Trash2 /> Quitar
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-line bg-fog/60 px-4 py-6 text-sm text-ink-muted hover:border-brand/40 hover:text-ink"
        >
          <ImagePlus className="size-6" />
          {loading ? "Procesando imagen…" : "Seleccionar o tomar fotografía"}
        </button>
      )}
      <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
    </Field>
  );
}
