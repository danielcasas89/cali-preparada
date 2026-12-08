"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Backpack, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/portal-ciudadano/plan", label: "Mi plan familiar", icon: Users },
  { href: "/portal-ciudadano/kit", label: "Mi kit", icon: Backpack },
];

/** Selector entre plan y kit: juntos forman la sección «Prepárate» */
export function PreparateTabs({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <div className={cn("flex rounded-xl bg-slate-200/60 p-1 sm:inline-flex", className)} role="tablist" aria-label="Prepárate">
      {TABS.map((t) => {
        const on = pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            role="tab"
            aria-selected={on}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:flex-none",
              on ? "bg-white text-brand shadow-card" : "text-ink-muted hover:text-ink",
            )}
          >
            <t.icon className="size-4" /> {t.label}
          </Link>
        );
      })}
    </div>
  );
}
