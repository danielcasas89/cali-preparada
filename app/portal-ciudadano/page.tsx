"use client";

import { InicioPublico } from "@/components/portal/inicio-publico";
import { MiEspacio } from "@/components/portal/mi-espacio";
import { useSesion } from "@/lib/hooks/use-data";

/** Sin cuenta: información general y registro. Con cuenta: el espacio del ciudadano. */
export default function PortalInicio() {
  const { cargando, sesion, ciudadano } = useSesion();
  if (cargando) return null;
  if (!sesion?.ciudadanoId) return <InicioPublico />;
  return ciudadano ? <MiEspacio /> : null;
}
