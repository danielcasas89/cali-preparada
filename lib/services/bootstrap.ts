import { seedData, configuracionSeed } from "@/lib/data/seed";
import { DOCUMENTS, SEED_VERSION, STORAGE_PREFIX, docs, repos } from "@/lib/repositories";
import { storage } from "@/lib/repositories/storage-adapter";
import type { Sesion } from "@/types";

// Se arranca como visitante; el portal y el panel activan la cuenta real al iniciar sesión
export const SESION_INICIAL: Sesion = { tipo: "ciudadano", ciudadanoId: "", usuarioId: null };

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
