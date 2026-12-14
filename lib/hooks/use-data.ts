"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { docs, repos, subscribe, type RepoEntity, type RepoKey } from "@/lib/repositories";
import { rolesSeed } from "@/lib/data/catalogos";
import type { ConfiguracionGeneral, ModuloKey, NivelPermiso, Sesion } from "@/types";

// Caché en memoria para evitar parpadeos al navegar entre páginas
const cache = new Map<string, unknown>();

export function useCollection<K extends RepoKey>(key: K) {
  const [data, setData] = useState<RepoEntity<K>[] | undefined>(() => cache.get(key) as RepoEntity<K>[] | undefined);

  useEffect(() => {
    let alive = true;
    const load = () =>
      (repos[key].list() as Promise<RepoEntity<K>[]>).then((items) => {
        cache.set(key, items);
        if (alive) setData(items);
      });
    load();
    const unsub = subscribe(key, load);
    return () => {
      alive = false;
      unsub();
    };
  }, [key]);

  return { data: data ?? [], loading: data === undefined };
}

function useDocument<T>(key: "configuracion" | "sesion") {
  const [data, setData] = useState<T | null | undefined>(() => cache.get(`doc:${key}`) as T | undefined);
  useEffect(() => {
    let alive = true;
    const load = () =>
      (docs[key].get() as Promise<T | null>).then((v) => {
        cache.set(`doc:${key}`, v);
        if (alive) setData(v);
      });
    load();
    const unsub = subscribe(key, load);
    return () => {
      alive = false;
      unsub();
    };
  }, [key]);
  return data;
}

export const useConfiguracion = () => useDocument<ConfiguracionGeneral>("configuracion");

/** Perfil de demostración activo y permisos simulados */
export function useSesion() {
  const sesion = useDocument<Sesion>("sesion");
  const { data: usuarios } = useCollection("usuarios");
  const { data: ciudadanos } = useCollection("ciudadanos");

  const usuario = usuarios.find((u) => u.id === sesion?.usuarioId);
  // Los mismos permisos que aplica el servidor
  const rol = rolesSeed.find((r) => r.id === usuario?.rolId);
  const ciudadano = ciudadanos.find((c) => c.id === sesion?.ciudadanoId);
  const esUsuario = sesion?.tipo === "usuario" && !!usuario?.activo;

  const nivel = useCallback(
    (modulo: ModuloKey): NivelPermiso => (esUsuario && rol ? rol.permisos[modulo] ?? "ninguno" : "ninguno"),
    [esUsuario, rol],
  );

  return useMemo(
    () => ({
      cargando: sesion === undefined,
      sesion,
      usuario,
      rol,
      ciudadano,
      esUsuario,
      nivel,
      puedeVer: (m: ModuloKey) => nivel(m) !== "ninguno",
      puedeEditar: (m: ModuloKey) => nivel(m) === "total",
      accesoAdmin: esUsuario && rol?.id !== undefined,
    }),
    [sesion, usuario, rol, ciudadano, esUsuario, nivel],
  );
}

/** Búsquedas rápidas de nombres en catálogos */
export function useCatalogos() {
  const { data: comunas } = useCollection("comunas");
  const { data: barrios } = useCollection("barrios");
  const { data: tiposRiesgo } = useCollection("tiposRiesgo");
  const { data: tiposVivienda } = useCollection("tiposVivienda");
  const { data: categoriasContenido } = useCollection("categoriasContenido");
  const { data: estadosReporte } = useCollection("estadosReporte");
  const { data: tiposActividad } = useCollection("tiposActividad");

  return useMemo(() => {
    const byId = <T extends { id: string; nombre: string }>(arr: T[]) => (id?: string) => arr.find((x) => x.id === id)?.nombre ?? "—";
    const comunasOrdenadas = [...comunas].sort((a, b) => a.numero - b.numero);
    return {
      comunas: comunasOrdenadas,
      comunasActivas: comunasOrdenadas.filter((c) => c.activo),
      barrios,
      barriosDe: (comunaId?: string) => barrios.filter((b) => b.comunaId === comunaId && b.activo).sort((a, b) => a.nombre.localeCompare(b.nombre)),
      tiposRiesgo,
      tiposVivienda,
      categoriasContenido,
      estadosReporte,
      tiposActividad,
      comuna: byId(comunas),
      barrio: byId(barrios),
      tipoRiesgo: byId(tiposRiesgo),
      tipoVivienda: byId(tiposVivienda),
      categoria: byId(categoriasContenido),
      estadoReporte: byId(estadosReporte),
      tipoActividad: byId(tiposActividad),
    };
  }, [comunas, barrios, tiposRiesgo, tiposVivienda, categoriasContenido, estadosReporte, tiposActividad]);
}
