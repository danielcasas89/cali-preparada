# CALI PREPARADA · MVP de demostración

Plataforma ciudadana de preparación y gestión del riesgo ante sismos para el Distrito Especial de Santiago de Cali.

> **Entorno de demostración.** Todos los nombres, documentos, teléfonos, direcciones y cifras son ficticios.

## Qué incluye

| Área | Ruta | Contenido |
|---|---|---|
| Portal ciudadano | `/portal-ciudadano` (la raíz `/` redirige aquí) | Inicio, registro, repositorio educativo, plan familiar, checklist del kit, reportes de riesgo con radicado y seguimiento, comunicados, directorio de emergencias, aviso de tratamiento de datos |
| Panel administrativo | `/admin` | Dashboard con metas, caracterización de hogares (formulario A–H), visor geográfico (Leaflet), bandeja de reportes con flujo de estados, actividades, control de los 125 kits con acta, contenidos, comunicados, informes CSV |

El **selector de perfiles** (arriba a la derecha) cambia entre el ciudadano y los roles del panel (administrador institucional, gestores y consulta). Cada rol ve solo los módulos y botones que su permiso permite. Desde el mismo selector se restauran los datos iniciales. No hay autenticación real.

## Identidad visual de la Alcaldía de Cali

- **Colores** (`tailwind.config.ts` y `app/globals.css`): azul institucional `#004884` como color principal, y verde `#00843D`, ocre `#CF7F00` y rojo `#C8211A` tomados de los Pantone del escudo (355 C, 145 C, 485 C). Los valores HEX son aproximaciones: si la Oficina de Comunicaciones entrega los códigos oficiales, se cambian en esos dos archivos.
- **Tipografía**: Montserrat, la complementaria del Manual de Identidad Visual 2024.
- **Logo**: copie el archivo oficial en `public/alcaldia/logo-alcaldia.png` (ver `public/alcaldia/LEEME.txt`). Mientras no exista, se muestra «Alcaldía de Santiago de Cali» en texto. El escudo no se incluye ni se redibuja en el código.
- El manual exige que las piezas de proyectos financiados por la Alcaldía sean aprobadas por la Oficina de Comunicaciones antes de su uso público.

## Ejecución local

Requisitos: Node.js 18.18 o superior (probado con Node 22).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # compilación de producción
npm start        # sirve la compilación
```

No requiere variables de entorno, base de datos ni servicios externos.

## Publicar en GitHub y Vercel

1. Cree un repositorio vacío en GitHub (por ejemplo `cali-preparada`).
2. En la carpeta del proyecto:
   ```bash
   git init
   git add .
   git commit -m "CALI PREPARADA MVP"
   git branch -M main
   git remote add origin https://github.com/<su-usuario>/cali-preparada.git
   git push -u origin main
   ```
3. En [vercel.com](https://vercel.com) → **Add New… → Project** → importe el repositorio.
4. Vercel detecta Next.js automáticamente. No cambie los comandos ni agregue variables. Pulse **Deploy**.
5. Cada `git push` a `main` genera un nuevo despliegue.

El plan gratuito (Hobby) de Vercel es suficiente para la demostración.

## Guion sugerido para la demostración

1. Abrir la URL: entra directo al portal ciudadano.
2. **Registrarme** (menú «Más» en celular) → crear un ciudadano ficticio.
3. **Mi plan**: diligenciar y guardar; ver el porcentaje.
4. **Mi kit**: marcar elementos y registrar la revisión.
5. **Reportar**: enviar un reporte con foto → anotar el radicado.
6. Selector de perfiles → **Administrador institucional** → **Reportes ciudadanos** → abrir el radicado → Validar → En gestión.
7. Volver al portal → **Mis reportes**: el estado aparece actualizado.
8. Crear un hogar, registrar una actividad y entregar un kit; el dashboard se recalcula.
9. Publicar un comunicado y un contenido; verlos en el portal.
10. Cambiar al perfil **Consulta** o a un gestor para mostrar que cada rol ve módulos distintos.
11. Recargar el navegador: los cambios se conservan. **Restaurar datos de demostración** desde el selector de perfiles.

## Arquitectura

```
app/                    Rutas (App Router)
  portal-ciudadano/     Portal ciudadano
  admin/                Panel administrativo
components/
  ui/                   Botones, campos, modal, avisos
  layout/               Logo, shells, selector de perfiles, control de acceso
  forms/ tables/ charts/ maps/ shared/
  providers/            Arranque de datos, tema y notificaciones
lib/
  repositories/         Persistencia: adaptador + repositorios por colección
  services/             Lógica de negocio (ciudadanía, gestión, sistema, indicadores, auditoría)
  data/                 Datos semilla y constantes del programa
  validations/          Esquemas Zod
  hooks/                Hooks de datos y sesión
types/                  Tipos del dominio
```

### Capa de datos reemplazable

- Todos los componentes leen y escriben a través de `lib/services` → `lib/repositories`.
- `lib/repositories/storage-adapter.ts` define una interfaz **asíncrona** (`read`, `write`, `remove`, `keys`). Hoy la implementa `localStorage`.
- Para migrar a Supabase/PostgreSQL: implementar `Repository<T>` (`list`, `getById`, `create`, `update`, `upsert`, `remove`) contra tablas reales en `lib/repositories/repository.ts` y mantener el bus `notify/subscribe` (o reemplazarlo por suscripciones en tiempo real). Los componentes no cambian.
- Las claves están separadas por dominio: `cp:ciudadano:*` (datos de la ciudadanía), `cp:gestion:*` (operación institucional) y `cp:sistema:*` (usuarios, roles, catálogos, auditoría y configuración).

### Datos de demostración

Generados con semilla fija en `lib/data/seed.ts`: 80 hogares, 12 reportes, 44 actividades, 15 ciudadanos, 10 contenidos, 5 comunicados, inventario de 125 kits (41 entregados, 11 asignados), 6 usuarios, 6 roles, 15 eventos de auditoría, 22 comunas y 68 barrios. Cambiar `SEED_VERSION` en `lib/repositories/keys.ts` obliga a recargar la semilla en todos los navegadores.

### Simulado o pendiente

- **Autenticación y permisos**: simulados en la interfaz. Los roles y permisos están en `lib/data/catalogos.ts`.
- **Notificaciones** (correo, SMS, push): no se envían; los comunicados solo se publican en el portal.
- **Mapa**: puntos ficticios alrededor del centroide aproximado de cada comuna; teselas públicas de CARTO/OpenStreetMap.
- **Fotografías**: se comprimen y guardan en el navegador (límite aproximado de 5 MB en localStorage).
- **Descargas de contenidos**: archivo de texto generado en el navegador.
- **Acta de entrega**: documento de demostración imprimible, sin validez legal.

## Antes de usar datos reales

Esta versión **no** es apta para información personal real. Se requiere como mínimo:

1. Autenticación real (proveedor de identidad, contraseñas con hash, MFA para funcionarios) y cierre de sesión.
2. Base de datos en servidor con control de acceso por rol aplicado en el backend (por ejemplo, Row Level Security en Supabase).
3. Cifrado en tránsito (HTTPS, ya provisto por Vercel) y en reposo; copias de seguridad; política de retención.
4. Política de tratamiento de datos aprobada por la entidad responsable conforme a la Ley 1581 de 2012 y el Decreto 1377 de 2013; registro y trazabilidad de autorizaciones; tratamiento reforzado de datos sensibles (salud, discapacidad).
5. Almacenamiento de archivos (fotos, evidencias, actas) en un servicio de objetos con URLs firmadas.
6. Auditoría inmutable registrada en el servidor.
7. Validación de los contenidos educativos y del directorio de emergencias por las entidades competentes.
8. Georreferenciación con capas oficiales de comunas y barrios y geocodificación autorizada.
9. Pruebas de seguridad, accesibilidad (WCAG 2.1 AA) y carga.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · componentes propios estilo shadcn/ui (class-variance-authority + tailwind-merge) · Lucide · Recharts · React Hook Form + Zod · Leaflet / React Leaflet · Montserrat (autoalojada).
