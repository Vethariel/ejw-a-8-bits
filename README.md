# e^jω a 8 bits

Herramienta web interactiva para aprender **teoría de la información y sistemas de comunicación** a través del sonido. Cada módulo conecta una fórmula del curso con un experimento sonoro que se puede manipular, con estética chiptune de 8 bits: ves la señal, su espectro y la ecuación, y oyes en el mismo instante lo que cada operación le hace a la música.

Proyecto final de *Teoría de la Información y Sistemas de Comunicación*, Ingeniería de Sistemas y Computación, Universidad Nacional de Colombia, 2026-II.

## Equipo

| Integrante | Rol |
|---|---|
| Daniel Alonso Gracia Pinto | Concepción e implementación |
| Juan Camilo Vergara Tao | Marco teórico y artículo |
| Andrew Nicolay Prieto Mendoza | Verificación de calidad, protocolo de validación y grabación de batería |

## Módulos

Los módulos siguen una **narrativa acumulativa**: cada uno reutiliza las intuiciones del anterior, y una misma pieza musical los recorre todos como si fuera una cadena de comunicación.

| Módulo | Experimento sonoro |
|---|---|
| Complejos y fasores | Un fasor giratorio cuya frecuencia es una nota; sumar fasores forma acordes |
| Series de Fourier | Construir timbres armónico por armónico |
| **Transformada y DFT** (módulo central) | Espectrograma en vivo de melodías, batería y micrófono |
| Sistemas LTI y filtros | Ecualizador y pasa bajas ideal y práctico |
| Muestreo y aliasing | Bajar f_s y oír las notas "dobladas" |
| PCM y cuantización | Bajar de 16 a 4 bits y oír el ruido de cuantización |
| Modulación delta | Sobrecarga de pendiente en el ataque de un tambor |
| Codificación de línea | Patrones rítmicos como trenes de pulsos NRZ, RZ y Manchester |

Extensiones, si el tiempo alcanza: entropía y Huffman, capacidad de Shannon y códigos correctores.

## Principios de diseño

- **Rango audible:** si una función propuesta por el estudiante no se puede oír (infrasonido, ultrasonido, nivel insuficiente o componentes por encima de Nyquist), la aplicación lo declara y explica por qué, pero sigue mostrando sus gráficas.
- **Retos guiados:** cada módulo plantea preguntas de predecir, observar y explicar, y la retroalimentación explica la causa.
- **Sin gamificación:** no hay puntos, insignias ni niveles. Lo que motiva es el contenido.
- **Estética al servicio del contenido:** el estilo 8-bit se aplica a los elementos que enseñan, nunca como decoración junto a gráficas o ecuaciones.

La justificación de cada principio, con sus fuentes, está en [`propuesta/referencias.md`](propuesta/referencias.md).

## Tecnología

Aplicativo web **estático, sin servidor**, publicado en GitHub Pages.

| Capa | Tecnología | Para qué |
|---|---|---|
| Aplicativo | SvelteKit 3 + `adapter-static` | Router de cliente y layout persistente; todas las páginas se prerenderizan |
| Interfaz | Svelte 5 | Lecciones, retos, experimentos y panel de audio |
| Estado | nanostores + `localStorage` | Progreso, posición y la señal propia del estudiante, sin cuentas ni servidor |
| Núcleo DSP | TypeScript puro (`web/src/lib/dsp`) | Fasores, FFT, audibilidad; probado con Vitest |
| Audio | Web Audio API + AudioWorklets | El worklet ejecuta el mismo código del núcleo: se oye el algoritmo probado |
| Gráficas | Canvas 2D de baja resolución | Rasterizado propio (Bresenham, fuente 3×5) para el estilo 8-bit |
| Fórmulas | KaTeX | Se renderizan al prerenderizar; una fórmula inválida detiene el build |
| Sin conexión | Service worker de SvelteKit | Funciona offline después de la primera visita |

**Escenario fijo.** El aplicativo ocupa toda la ventana y nunca se desplaza. Su tamaño mínimo lógico es 1600×900: en ventanas menores se reduce entero, y en ventanas mayores gana espacio en vez de agrandarse. La versión móvil no está disponible: en pantallas pequeñas se muestra un aviso.

- El micrófono se procesará solo en el navegador: no se grabará ni se enviará nada.
- Audio: sonido sintetizado, grabaciones propias de batería y canciones libres de derechos de autor.

## Desarrollo

```bash
cd web
npm install
npm run dev       # servidor local
npm test          # pruebas del núcleo DSP
npm run check     # tipos (svelte-check)
npm run build     # sitio estático en web/build
```

### Escribir una lección

Cada módulo está registrado en `web/src/lib/lecciones/index.ts`. Su lección vive en `web/src/lib/lecciones/<id>/Leccion.svelte`; si no existe, se muestra el plan del módulo. La estructura es explícita, porque cada pantalla debe caber sin desplazamiento:

```svelte
<Leccion id="fasores">
  <Paso titulo="Octavas: el oído escucha razones">      <!-- aparece en la barra de pasos -->
    {#snippet experimento()}<Fasores preset="octava" />{/snippet}   <!-- fijo a la derecha -->
    <Pantalla>
      <p>La nota MIDI {@html m`m`} tiene frecuencia</p>
      {@html mb`f = 440 \cdot 2^{(m-69)/12}`}
      <Reto id="fasores-octava" tipo="predecir" pregunta={String.raw`… $2^{1/12}$ …`} opciones={[…]} />
    </Pantalla>
    <Pantalla>…</Pantalla>                                <!-- siguiente pantalla del mismo paso -->
  </Paso>
</Leccion>
```

- Fórmulas en el marcado: ``{@html m`…`}`` en línea y ``{@html mb`…`}`` en bloque. En los textos de un `<Reto>` (cadenas JS) se usa `$…$`.
- En desarrollo, la consola avisa si una pantalla no cabe y hay que dividirla.
- Los retos cuentan solos para el progreso del paso y del módulo.

El flujo `.github/workflows/desplegar.yml` prueba, revisa tipos, compila y publica el sitio en cada push a `main` que toque `web/`. Requiere activar GitHub Pages con la fuente «GitHub Actions».

## Estructura del repositorio

```
propuesta/
  propuesta.tex       Propuesta (plantilla IEEE, referencias APA)
  propuesta.pdf       Versión compilada
  referencias.md      Referencias comentadas y decisiones de diseño
web/                  Aplicativo (SvelteKit + Svelte + TypeScript)
  src/routes/           Portada, página de módulo y layout del aplicativo
  src/lib/lecciones/    Registro de módulos y una lección por carpeta
  src/lib/leccion/      Leccion, Paso y Pantalla (navegación por pantallas)
  src/lib/dsp/          Núcleo de procesamiento de señales y sus pruebas
  src/lib/audio/        AudioContext único y AudioWorklets
  src/lib/graficas/     Lienzo pixel, fuente 3×5 y paleta
  src/lib/componentes/  Reto, progreso, barra de módulos y panel de audio
  src/lib/experimentos/ Un componente por experimento
  src/lib/estado/       Progreso, posición, audio y señal (localStorage)
  src/service-worker/   Uso sin conexión
.github/workflows/desplegar.yml` prueba, revisa tipos, compila y publica el sitio en cada push a `main` que toque `web/`. Requiere activar GitHub Pages con la fuente «GitHub Actions».

## Estructura del repositorio

```
propuesta/
  propuesta.tex       Propuesta (plantilla IEEE, referencias APA)
  propuesta.pdf       Versión compilada
  referencias.md      Referencias comentadas y decisiones de diseño
web/                  Aplicación (Astro + Svelte + TypeScript)
  src/content/modulos/  Lecciones en MDX, una por módulo
  src/dsp/              Núcleo de procesamiento de señales y sus pruebas
  src/audio/            AudioContext único y AudioWorklets
  src/graficas/         Lienzo pixel, fuente 3×5 y paleta
  src/componentes/      Reto, progreso y barra de módulos
  src/experimentos/     Un componente Svelte por experimento
  src/estado/           Progreso y señal del estudiante (localStorage)
.github/workflows/    Despliegue a GitHub Pages
registro-uso-ia.md    Registro de uso de IA para la declaración del artículo
```

Fuera del repositorio (ver `.gitignore`):
- **`fuentes/`:** PDFs de los artículos citados.
- **Documentos guía del curso:** programa y proyectos sugeridos.

Son material con derechos de terceros.

## Compilar la propuesta

```bash
cd propuesta
latexmk -pdf propuesta.tex
```

También compila en Overleaf subiendo solo `propuesta.tex`. No hay archivo `.bib` aparte.

## Uso de IA

Se permite usar herramientas de IA en el curso, siempre que se declare. Cada uso se registra en [`registro-uso-ia.md`](registro-uso-ia.md) con qué se hizo y cómo se verificó.

## Estado

- [ ] Propuesta: borrador listo, falta la revisión del equipo (entrega: 18 de noviembre de 2026)
- [x] Prototipo técnico: aplicativo SvelteKit en escenario fijo, lecciones por pantallas, retos, progreso y módulo de fasores de punta a punta (pendiente de revisión del equipo)
- [ ] Módulos de complejos a codificación de línea (fasores en borrador; los demás, en construcción)
- [ ] Verificación contra ejemplos conocidos
- [ ] Artículo final y sustentación
