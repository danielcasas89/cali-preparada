import { repos } from "@/lib/repositories";

/**
 * Ubicación demostrativa: un punto aleatorio cercano al centroide de la comuna.
 * No se geocodifican direcciones reales. Para georreferenciación real se debe
 * reemplazar esta función por un servicio de geocodificación autorizado.
 */
export async function coordenadasDemo(comunaId: string) {
  const comuna = await repos.comunas.getById(comunaId);
  const lat = comuna?.lat ?? 3.4372;
  const lng = comuna?.lng ?? -76.5225;
  return {
    lat: +(lat + (Math.random() - 0.5) * 0.012).toFixed(5),
    lng: +(lng + (Math.random() - 0.5) * 0.012).toFixed(5),
  };
}
