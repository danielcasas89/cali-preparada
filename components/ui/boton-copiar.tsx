"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useFeedback } from "@/components/providers/feedback-provider";
import { cn } from "@/lib/utils";

/** Copia un texto al portapapeles; si el navegador no deja, abre el menú de compartir del celular */
export function BotonCopiar({ texto, compartir, etiqueta = "Copiar", className }: { texto: string; compartir: string; etiqueta?: string; className?: string }) {
  const { toast } = useFeedback();
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      toast("exito", "Copiado", "Pégalo donde quieras guardarlo.");
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      if (navigator.share) navigator.share({ text: compartir }).catch(() => null);
      else toast("error", "No se pudo copiar", "Selecciona el número y cópialo manualmente.");
    }
  };
  return (
    <button
      type="button"
      onClick={copiar}
      className={cn("grid size-10 place-items-center rounded-xl border border-line bg-white text-ink-muted hover:bg-fog hover:text-brand", className)}
      aria-label={copiado ? "Copiado" : etiqueta}
      title={copiado ? "Copiado" : etiqueta}
    >
      {copiado ? <Check className="size-5 text-guadua" /> : <Copy className="size-5" />}
    </button>
  );
}
