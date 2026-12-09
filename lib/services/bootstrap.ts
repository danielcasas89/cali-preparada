import { seedData, configuracionSeed } from "@/lib/data/seed";
import { DOCUMENTS, SEED_VERSION, STORAGE_PREFIX, docs, notifyAll, repos } from "@/lib/repositories";
import { storage } from "@/lib/repositories/storage-adapter";
import type { Sesion } from "@/types";

// El portal arranca como visitante (sin cuenta ciudadana); el perfil de funcionario queda listo para el panel
export const SESION_INICIAL: Sesion = { tipo: "usuario", ciudadanoId: "", usuarioId: "u2" };

async function writeSeed() {
  await Promise.all(
    (Object.keys(seedData) as (keyof typeof seedData)[]).map((k) =>
      // Cada repositorio conoce su tipo; aquí se escribe la semilla correspondiente
      (repos[k] as { replaceAll(items: unknown[]): Promise<void> }).replaceAll(seedData[k]),
    ),
  );
  await docs.configuracion.set(configuracionSeed);
  await storage.write(DOCUMENTS.version, SEED_VERSION);
}

/** Carga los datos de demostración la primera vez (o si cambió la versión semilla) */
export async function ensureSeeded() {
  const version = await storage.read<string>(DOCUMENTS.version);
  if (version !== SEED_VERSION) {
    const keys = await storage.keys(STORAGE_PREFIX);
    await Promise.all(keys.map((k) => storage.remove(k)));
    await writeSeed();
    await docs.sesion.set(SESION_INICIAL);
  }
  if (!(await docs.sesion.get())) await docs.sesion.set(SESION_INICIAL);
}

/** Borra todos los cambios y restaura los datos iniciales, conservando el perfil activo */
export async function resetDemoData() {
  const sesion = (await docs.sesion.get()) ?? SESION_INICIAL;
  const keys = await storage.keys(STORAGE_PREFIX);
  await Promise.all(keys.map((k) => storage.remove(k)));
  await writeSeed();
  const ciudadanoExiste = seedData.ciudadanos.some((c) => c.id === sesion.ciudadanoId);
  const usuarioExiste = seedData.usuarios.some((u) => u.id === sesion.usuarioId);
  await docs.sesion.set({
    ...sesion,
    ciudadanoId: ciudadanoExiste ? sesion.ciudadanoId : "",
    usuarioId: usuarioExiste ? sesion.usuarioId : SESION_INICIAL.usuarioId,
  });
  notifyAll();
}
