# e^jω a 8 bits

Herramienta web interactiva para aprender **teoría de la información y sistemas de comunicación** a través del sonido. Cada módulo conecta una fórmula del curso con un experimento sonoro que se puede manipular, con estética chiptune de 8 bits: ves la señal, su espectro y la ecuación, y oyes en el mismo instante lo que cada operación le hace a la música.

Proyecto final de *Teoría de la Información y Sistemas de Comunicación*, Ingeniería de Sistemas y Computación, Universidad Nacional de Colombia, 2026-II.

## Equipo

| Integrante | Rol |
|---|---|
| Daniel Alonso Gracia Pinto | Concepción e implementación |
| Juan Camilo Vergara Tao | Marco teórico y artículo |
| Andrew Nicolay Prieto Mendoza | Verificación de calidad, protocolo de validación y usuario cero |

## Módulos

Los módulos siguen una **narrativa acumulativa**: cada uno reutiliza las intuiciones del anterior, y la canción que el estudiante escribe al empezar, o una partitura sugerida, los recorre todos como si fuera una cadena de comunicación.

| Módulo | Experimento sonoro |
|---|---|
| Introducción | El taller, el ajuste de volumen, la canción del estudiante y los fundamentos: señal, sinusoide, potencia y límites del oído |
| Complejos y fasores | Un fasor giratorio cuya frecuencia es una nota; sumar fasores forma acordes |
| Series de Fourier | Construir timbres armónico por armónico |
| **Transformada y DFT** (módulo central) | Espectrograma en vivo de la canción y del micrófono |
| Sistemas LTI y filtros | Ecualizador y pasa bajas ideal y práctico |
| Muestreo y aliasing | Bajar f_s y oír las notas "dobladas" |
| PCM y cuantización | Bajar de 16 a 4 bits y oír el ruido de cuantización |
| Modulación delta | Sobrecarga de pendiente en un sonido con ataque fuerte |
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
| Interfaz | Svelte 5 | El taller de Stereo: motor de escenas, instrumentos y retos |
| Guion | Markdown en `docs/guion/` | Cada escena se juega desde su `.md` y su puesta en escena; no hay copia en el código |
| Núcleo DSP | TypeScript puro (`web/src/lib/dsp`) | Fasores, FFT, audibilidad; probado con Vitest |
| Audio | Web Audio API | Las salidas del taller: generador, parlante y voz de Stereo |
| Gráficas | Pixel art en un lienzo de 400×225 ampliado ×4 | El taller y Stereo al estilo 8-bit |
| Fórmulas | KaTeX | Las fórmulas del manual, la pizarra y los instrumentos |
| Sin conexión | Service worker de SvelteKit | Funciona offline después de la primera visita |

**Escenario fijo.** El aplicativo ocupa toda la ventana y nunca se desplaza. Su tamaño mínimo lógico es 1600×900: en ventanas menores se reduce entero, y en ventanas mayores gana espacio en vez de agrandarse. La versión móvil no está disponible: en pantallas pequeñas se muestra un aviso.

- El micrófono se procesará solo en el navegador y nada se enviará. Lo grabado solo se guarda, también en el navegador, si el estudiante decide usarlo en su canción, y se puede borrar.
- Audio: sonido sintetizado, la canción que escribe el estudiante, partituras sugeridas de dominio público y muestras con licencia libre.

## Documentación

La especificación del aplicativo está en [`docs/`](docs/README.md): visión, reglas de diseño y una ficha por módulo con sus secciones de Lathi y Ding, retos y verificación. El código se escribe a partir de ella.

## Desarrollo

```bash
cd web
npm install
npm run dev       # servidor local
npm test          # pruebas del núcleo DSP y del lector del guion
npm run check     # tipos (svelte-check)
npm run guion     # valida el guion, su puesta en escena y su voz
npm run build     # sitio estático en web/build
```

### Presentación

La presentación de la sustentación está en [`presentacion/`](presentacion/slides.md), hecha con [Slidev](https://sli.dev) y la misma estética del taller. Se abre desde el botón «Presentación» de la barra superior del taller.

```bash
cd presentacion
npm install
npm run dev       # http://localhost:3030 (el botón del taller apunta aquí en desarrollo)
npm run export    # PDF, si hace falta
```

Al publicar, el flujo de despliegue la compila en `<base>/presentacion/`.

### Llevar una escena al taller

El aplicativo es el taller: `/` abre el inicio y juega las escenas del guion en orden. `/?pantalla=M0-E05` salta a una escena, y la barra de revisión de arriba a la derecha permite moverse entre ellas. `/voz/` es la escucha de revisión de la voz de Stereo.

1. El guion de la escena (`docs/guion/m0/M0-E05.md`) dice lo que pasa; ver [`docs/guion.md`](docs/guion.md).
2. Su puesta en escena (`docs/guion/puesta/M0-E05.md`) dice cómo se ve; ver [`docs/guion/puesta/README.md`](docs/guion/puesta/README.md).
3. La escena se registra con su escenario en `web/src/lib/prototipo/escenarios.ts`.
4. `npm run guion` comprueba que guion, puesta y voz concuerden.

El flujo `.github/workflows/desplegar.yml` prueba, revisa tipos, compila y publica el sitio y la presentación en cada push a `main` que toque `web/` o `presentacion/`. Requiere activar GitHub Pages con la fuente «GitHub Actions».

## Estructura del repositorio

```
propuesta/
  propuesta.tex       Propuesta (plantilla IEEE, referencias APA)
  propuesta.pdf       Versión compilada
  referencias.md      Referencias comentadas y decisiones de diseño
presentacion/         Presentación de la sustentación (Slidev)
web/                  Aplicativo (SvelteKit + Svelte + TypeScript)
  src/routes/           El taller (/), la escucha de la voz (/voz/) y el layout
  src/lib/prototipo/    Motor de escenas, taller, Stereo, instrumentos y audio
  src/lib/guion/        Lector y validador del guion, la puesta y la voz
  src/lib/voz/          Líneas de voz de Stereo y sus audios
  src/lib/dsp/          Núcleo de procesamiento de señales y sus pruebas
  scripts/              Validador del guion y plantilla de voz
  static/voz/           Voz de Stereo, original y con filtro
  src/service-worker/   Uso sin conexión
.github/workflows/    Despliegue a GitHub Pages
docs/                 Especificación del aplicativo (visión, diseño y módulos)
  guion/              Escaleta, escenas, puesta en escena y voz de Stereo
scripts/voz/          Filtro de robot de la voz de Stereo
  registro-uso-ia.md  Registro de uso de IA para la declaración del artículo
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

Se permite usar herramientas de IA en el curso, siempre que se declare. Cada uso se registra en [`docs/registro-uso-ia.md`](docs/registro-uso-ia.md) con qué se hizo y cómo se verificó.

## Estado

- [x] Propuesta (entregada el 18 de noviembre de 2026)
- [x] Guion de los módulos 0 y 1 (27 escenas)
- [ ] El taller juega los módulos 0 y 1 (hoy: M0-E01 a M0-E08)
- [ ] Voz de Stereo para los módulos 0 y 1 (hoy: M0-E01 a M0-E03)
- [ ] Módulos 2 a 8
- [ ] Verificación contra ejemplos conocidos
- [ ] Artículo final y sustentación
