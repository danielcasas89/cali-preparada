-- Comunicados y guías educativas (Aprende)

create table if not exists public.comunicados (
  id                 uuid primary key default gen_random_uuid(),
  titulo             text not null check (char_length(titulo) between 5 and 160),
  mensaje            text not null check (char_length(mensaje) between 15 and 1000),
  categoria          text not null check (categoria in ('prevencion','institucional','campana','comuna')),
  audiencia          text not null default 'todos',
  estado             text not null default 'borrador' check (estado in ('borrador','publicado')),
  fecha_publicacion  date not null default (now() at time zone 'America/Bogota')::date,
  creado_por         text not null,
  actualizado_por    text not null,
  creado             timestamptz not null default now(),
  actualizado        timestamptz not null default now()
);
create index if not exists comunicados_publicados on public.comunicados (estado, fecha_publicacion desc);

create table if not exists public.contenidos (
  id               text primary key default gen_random_uuid()::text,
  categoria        text not null,
  titulo           text not null check (char_length(titulo) between 5 and 160),
  descripcion      text not null check (char_length(descripcion) between 10 and 220),
  cuerpo           text not null,
  imagen_url       text,
  enlace           text,
  descargable      boolean not null default false,
  publicado        boolean not null default false,
  fecha            date not null default (now() at time zone 'America/Bogota')::date,
  creado_por       text not null default 'Sistema',
  actualizado_por  text not null default 'Sistema',
  creado           timestamptz not null default now(),
  actualizado      timestamptz not null default now()
);
create index if not exists contenidos_publicados on public.contenidos (publicado, categoria);

alter table public.comunicados enable row level security;
alter table public.contenidos  enable row level security;

-- Imágenes de las guías (públicas: se muestran en el portal)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contenidos', 'contenidos', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Guías iniciales (cartilla y folleto de la campaña)
insert into public.contenidos (id, categoria, titulo, descripcion, cuerpo, descargable, publicado, fecha) values
  ('ct11', 'conocer-riesgo', '¿Por qué tiembla en Cali?', 'Tres placas tectónicas, varias fallas y seis microzonas sísmicas.', 'Un sismo es la liberación repentina de energía acumulada en el interior de la Tierra. Esa energía viaja en ondas y hace vibrar el suelo que pisamos.

El Valle del Cauca está donde se encuentran tres placas tectónicas: Nazca, Suramericana y Caribe. La región también la cruzan sistemas de fallas como Cauca-Almaguer, Cali-Patía y Dagua-Calima.

Cali está clasificada con amenaza sísmica alta en los estudios oficiales. No es para vivir con miedo: es para vivir preparados.

La ciudad tiene seis microzonas sísmicas, de los cerros a la llanura aluvial. Un mismo sismo se siente distinto según el suelo y la forma en que está construida cada edificación.

Fuentes: Servicio Geológico Colombiano · Microzonificación sísmica de Santiago de Cali.', true, true, '2026-10-03'),
  ('ct12', 'conocer-riesgo', 'Magnitud, intensidad y réplicas', 'Las palabras clave para entender un boletín del Servicio Geológico Colombiano.', 'Magnitud: la energía que liberó el sismo. Es un solo valor para todo el evento.

Intensidad: cómo se sintió y qué daños dejó en cada lugar. Cambia de un barrio a otro.

Epicentro: el punto de la superficie ubicado justo encima de donde se originó el sismo.

Réplicas: sismos que siguen a uno fuerte durante días, semanas o meses. Suelen ser menores, pero pueden derribar estructuras que quedaron debilitadas.

Fuente: Servicio Geológico Colombiano.', false, true, '2026-10-04'),
  ('ct01', 'antes-durante-despues', 'Antes, durante y después de un sismo', 'Una guía general para saber qué hacer en cada momento.', 'Antes: haz tu plan familiar, elige un punto de encuentro, ten la maleta lista, asegura los muebles altos y aprende a cerrar el gas, el agua y la energía.

Durante: agáchate, cúbrete y sujétate. Aléjate de ventanas, vidrios y fachadas. No corras, no uses el ascensor y no salgas por las ventanas.

Después: sal con calma hacia el punto de encuentro, revisa si hay heridos y llama al 123, no vuelvas a entrar si hay daños, usa mensajes de texto y sigue solo las fuentes oficiales.', true, true, '2026-10-05'),
  ('ct03', 'riesgos-vivienda', 'Prepara tu vivienda', 'Fija los muebles, despeja las salidas y revisa si tu casa cumple la norma.', 'Identifica los lugares seguros: bajo mesas firmes o junto a muros interiores, lejos de las ventanas.

Fija a la pared estanterías, televisores, cilindros y calentadores. No cuelgues objetos pesados sobre camas y sofás.

Aprende a cerrar las llaves del gas y del agua y a bajar los tacos de la luz.

Mantén despejados pasillos, escaleras y salidas.

Si tu casa se construyó o se amplió sin ingeniero, pide una revisión. Toda obra debe cumplir la norma sismorresistente NSR-10.', true, true, '2026-10-17'),
  ('ct04', 'plan-familiar', 'Tu plan familiar', 'Dos puntos de encuentro, un contacto fuera de Cali y quién hace qué.', 'Acuerden dos puntos de encuentro: uno cerca de casa y otro fuera del barrio.

Elijan un contacto fuera de Cali al que todos le cuenten cómo están.

Repartan tareas: quién cierra el gas, quién acompaña a los niños y a las personas mayores, quién lleva la mascota.

Guarden copia de los documentos en una bolsa plástica y en la nube.

Practiquen: hagan un simulacro en casa dos veces al año y conozcan el plan de emergencia del colegio, del trabajo y del conjunto.

Con tu cuenta puedes llenar el plan aquí en el portal y tenerlo siempre a mano.', true, true, '2026-10-25'),
  ('ct05', 'maleta', 'Tu maleta de emergencia', 'Los 12 elementos para las primeras 72 horas.', 'Una por hogar, liviana y cerca de la salida. Debe alcanzar para las primeras 72 horas.

Agua potable para tres días · alimentos no perecederos y abrelatas · botiquín · medicamentos de uso permanente con copia de la fórmula · linterna con pilas de repuesto (no uses velas) · radio de pilas · pito · copias de documentos en bolsa plástica · efectivo en billetes pequeños · cargador y batería portátil · ropa, cobija, tapabocas y aseo · copia de las llaves y teléfonos anotados en papel.

Según tu hogar, agrega: pañales y leche de fórmula para bebés; gafas, audífonos y pilas para personas mayores; alimento, correa y carné de vacunas para mascotas.

Revísala cada seis meses: cambia el agua, los alimentos, las pilas y los medicamentos vencidos. Junto a la cama, deja unos zapatos cerrados y una linterna.', true, true, '2026-10-30'),
  ('ct08', 'poblacion-prioritaria', 'Que nadie se quede atrás', 'Niños, personas mayores y con discapacidad: quién los acompaña.', 'Si en tu hogar hay niños, personas mayores o personas con discapacidad, el plan debe decir quién las acompaña y qué necesitan: medicamentos, gafas, audífonos, bastón o silla de ruedas.

Habla con tus vecinos y acuerden cómo apoyarse.

La gestión del riesgo es responsabilidad de las autoridades y de todos los habitantes del país (Ley 1523 de 2012).', true, true, '2026-11-16'),
  ('ct09', 'organizacion-comunitaria', 'Organízate con tus vecinos', 'Cómo prepararse en comunidad con los líderes del barrio.', 'Identifiquen en la cuadra a las personas que necesitan apoyo especial.

Armen grupos de vecinos para compartir información y practicar simulacros juntos.', false, true, '2026-11-22'),
  ('ct02', 'protegerse', 'Agáchate, cúbrete y sujétate', 'Los tres pasos que debes tener practicados.', 'Un sismo fuerte dura segundos. No hay tiempo de pensar: hay que haberlo practicado.

1. Agáchate: baja al suelo sobre manos y rodillas antes de que el sismo te tumbe.

2. Cúbrete: protege cabeza y cuello bajo una mesa firme. Si no hay, pégate a un muro interior.

3. Sujétate: agárrate de la mesa y quédate ahí hasta que el movimiento termine.

Mientras tiembla, no corras, no uses el ascensor, no te pares bajo el marco de la puerta, no salgas al balcón y no empujes a nadie.', true, true, '2026-10-10'),
  ('ct13', 'protegerse', 'Según dónde estés', 'En casa, en un edificio alto, en la calle, manejando, en el MIO o en silla de ruedas.', 'En casa o en el trabajo: quédate adentro, lejos de ventanas y de objetos que puedan caer.

En un edificio alto: no corras a las escaleras ni uses el ascensor. Evacúa cuando deje de moverse.

En la calle: ve a un espacio abierto, lejos de fachadas, postes, cables y árboles.

Manejando: baja la velocidad y detente lejos de postes y vallas. Si estás en un puente, sigue hasta salir de él.

En el MIO o entre mucha gente: sujétate, cubre tu cabeza y no corras hacia las puertas.

En silla de ruedas: ubícate junto a un muro interior, frena las ruedas y cubre cabeza y cuello.', true, true, '2026-10-11'),
  ('ct14', 'despues-sismo', 'Qué hacer y qué no después de un sismo', 'Gas, cables caídos, réplicas, mensajes de texto y rumores.', 'Qué hacer: revisa cómo estás tú y cómo están los demás. Si es seguro, cierra el gas, el agua y la luz antes de salir. Evacúa por las escaleras, con tu maleta, hasta el punto de encuentro. Escribe mensajes de texto en vez de llamar. Revisa columnas, vigas y muros: si ves grietas grandes o inclinación, sal y repórtalo. Si vuelve a temblar: agáchate, cúbrete y sujétate.

Qué no hacer: no enciendas fósforos, velas ni interruptores si huele a gas. No toques cables caídos ni postes inclinados. No regreses a una edificación dañada hasta que personal técnico la revise. No uses el ascensor. No camines descalzo. No vayas a mirar las zonas afectadas. No reenvíes cadenas ni rumores.', true, true, '2026-11-04'),
  ('ct15', 'despues-sismo', 'Si quedas atrapado', 'Cúbrete del polvo, usa el pito y no grites sin parar.', 'Cúbrete nariz y boca con la ropa.

No grites sin parar: tragas polvo. Golpea un tubo o una pared, o usa el pito, para que te ubiquen.

Si puedes, envía un mensaje de texto.

No intentes sacar a nadie de los escombros: llama al 123.', true, true, '2026-11-05'),
  ('ct16', 'despues-sismo', '¿Tu vivienda quedó con daños?', 'Cómo reportarla y por qué esperar la evaluación técnica.', 'Repórtalo a la Secretaría de Gestión del Riesgo y espera la evaluación técnica antes de volver a habitarla.

Una estructura dañada puede caerse con una réplica menor. Si hay peligro, llama al 123.

Con tu cuenta en el portal puedes reportar grietas, muros en peligro, postes caídos o fugas en tu barrio.', false, true, '2026-11-07'),
  ('ct07', 'cuidado-emocional', 'Cuida también tu mente', 'Miedo, insomnio y sobresaltos son reacciones normales.', 'Miedo, insomnio y sobresaltos son reacciones normales después de un sismo.

Habla de lo que sientes y acompaña a los niños y a las personas mayores. Mantén rutinas sencillas.

Si el malestar no mejora, busca ayuda profesional.', true, true, '2026-11-13'),
  ('ct06', 'primeros-auxilios', 'Primeros auxilios básicos', 'Qué hacer mientras llega la ayuda especializada.', 'Antes de ayudar, verifica que el lugar sea seguro.

Llama a la línea 123 y sigue las indicaciones del operador.

Esta es una orientación general y no reemplaza un curso certificado de primeros auxilios.', false, true, '2026-11-06'),
  ('ct10', 'lineas-emergencia', 'Líneas de emergencia', 'Los números que siempre debes tener a la mano.', '123 Emergencias · 119 Bomberos · 132 Cruz Roja · 144 Defensa Civil · 112 Policía Nacional.

Guárdalos en tu celular y en un lugar visible de la casa.', true, true, '2026-11-28'),
  ('ct17', 'mitos', 'Mitos y verdades sobre los sismos', 'Predicción, «clima de temblor», triángulo de la vida, marco de la puerta y más.', 'Mito: «Los sismos se pueden predecir». Verdad: nadie puede anunciar la fecha, la hora, el lugar ni la magnitud de un sismo. Un mensaje que lo anuncie es falso. (SGC)

Mito: «Cuando hace mucho calor es porque va a temblar». Verdad: no existe el «clima de temblor». En Colombia tiembla todos los días: con sol, con lluvia, de día y de noche. (SGC)

Mito: «Los temblores pequeños evitan uno grande». Verdad: liberan apenas una parte de la energía acumulada y no impiden uno mayor. (SGC)

Mito: «Los animales avisan antes de un terremoto». Verdad: no hay evidencia científica consistente. (USGS)

Mito: «El triángulo de la vida es el lugar más seguro». Verdad: la UNGRD no lo recomienda para nuestras construcciones. Lo indicado es agacharse, cubrirse y sujetarse. (UNGRD)

Mito: «Hay que pararse bajo el marco de la puerta». Verdad: el marco no protege de lo que cae. Es mejor una mesa firme o un muro interior. (USGS)

Mito: «Apenas empiece a temblar hay que salir corriendo». Verdad: correr provoca caídas y te expone a vidrios y fachadas. Primero protégete; evacúa cuando el movimiento termine. (UNGRD)

Mito: «Si ya pasó el fuerte, lo que sigue no es peligroso». Verdad: las réplicas pueden derribar estructuras debilitadas. (SGC)', true, true, '2026-11-24'),
  ('ct18', 'mitos', 'Cómo reconocer un rumor', 'Antes de reenviar una cadena, verifícala en los canales oficiales.', 'Si un mensaje anuncia la fecha o la hora de un sismo, es falso.

El RUFE y las ayudas no se tramitan por enlaces ni códigos QR.

Antes de reenviar una cadena, verifícala en los canales oficiales: Servicio Geológico Colombiano (sgc.gov.co), UNGRD (gestiondelriesgo.gov.co) y Alcaldía de Cali (cali.gov.co).', false, true, '2026-11-25')

on conflict (id) do nothing;
