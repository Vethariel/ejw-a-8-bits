<script lang="ts" module>
  import type { NotaFasor } from '../estado/senal';

  export const PRESETS = {
    la440: { nombre: 'La4', notas: [{ nota: 69, amplitud: 1, faseGrados: 0 }] },
    octava: {
      nombre: 'Octava',
      notas: [
        { nota: 69, amplitud: 0.7, faseGrados: 0 },
        { nota: 81, amplitud: 0.7, faseGrados: 0 },
      ],
    },
    acorde: {
      nombre: 'Do mayor',
      notas: [
        { nota: 60, amplitud: 0.6, faseGrados: 0 },
        { nota: 64, amplitud: 0.6, faseGrados: 0 },
        { nota: 67, amplitud: 0.6, faseGrados: 0 },
      ],
    },
    contrafase: {
      nombre: 'Contrafase',
      notas: [
        { nota: 69, amplitud: 1, faseGrados: 0 },
        { nota: 69, amplitud: 1, faseGrados: 180 },
      ],
    },
  } satisfies Record<string, { nombre: string; notas: NotaFasor[] }>;

  export type NombrePreset = keyof typeof PRESETS;
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import katex from 'katex';
  import { LienzoPixel } from '../graficas/lienzo';
  import { COLORES_FASOR, PALETA } from '../graficas/paleta';
  import { frecuenciaDeNota, nombreDeNota } from '../dsp/notas';
  import { amplitudMaxima, angulo, espectroBilateral, valor, type Fasor } from '../dsp/fasores';
  import { magnitud } from '../dsp/complejo';
  import { audibilidadDeFrecuencia } from '../dsp/audibilidad';
  import { FuenteFasores } from '../audio/fasores-nodo';
  import { liberarSalida, tomarSalida } from '../audio/contexto';
  import { respuestas } from '../estado/progreso';
  import { miSenal } from '../estado/senal';
  import { numero, numeroTex } from '../matematicas';

  interface Props {
    /** Configuración inicial. */
    preset?: NombrePreset;
    /** Botones de configuración rápida que se ofrecen. */
    presets?: NombrePreset[];
    /** Vista inicial del plano complejo. */
    vista?: 'fasor' | 'par';
    /** Si el estudiante puede cambiar de vista. */
    cambiarVista?: boolean;
    maxFasores?: number;
    /** Id de un reto que debe responderse antes de usar el experimento. */
    requiere?: string;
    titulo?: string;
  }

  let {
    preset = 'la440',
    presets = [],
    vista: vistaInicial = 'fasor',
    cambiarVista = false,
    maxFasores = 4,
    requiere,
    titulo = 'Experimento',
  }: Props = $props();

  const NOTA_MIN = 48; // Do3
  const NOTA_MAX = 84; // Do6
  const NOTAS = Array.from({ length: NOTA_MAX - NOTA_MIN + 1 }, (_, i) => NOTA_MIN + i);
  const FS_REFERENCIA = 48_000;

  /** Cámara lenta fija: el La4 (440 Hz) da media vuelta por segundo en pantalla. */
  const CAMARA_LENTA = 880;
  /** Ventana de la gráfica temporal, en segundos reales. */
  const VENTANA = 0.01;

  const clonar = (n: readonly NotaFasor[]) => n.map((x) => ({ ...x }));

  // Valor inicial: después el estudiante lo cambia.
  // svelte-ignore state_referenced_locally
  let notas = $state<NotaFasor[]>(clonar(PRESETS[preset].notas));
  // Valor inicial: después el estudiante lo cambia.
  // svelte-ignore state_referenced_locally
  let vista = $state<'fasor' | 'par'>(vistaInicial);
  let animando = $state(true);
  let sonando = $state(false);
  let saltarBloqueo = $state(false);
  let avisoGuardado = $state('');

  const fasores = $derived<Fasor[]>(
    notas.map((n) => ({
      frecuencia: frecuenciaDeNota(n.nota),
      amplitud: n.amplitud,
      fase: (n.faseGrados * Math.PI) / 180,
    })),
  );
  const sumaAmplitudes = $derived(amplitudMaxima(fasores));
  const bloqueado = $derived(!!requiere && !$respuestas[requiere] && !saltarBloqueo);
  const avisos = $derived(
    fasores
      .map((f) => audibilidadDeFrecuencia(f.frecuencia, FS_REFERENCIA))
      .filter((a) => !a.audible)
      .map((a) => (a.audible ? '' : a.explicacion)),
  );

  // ---------- Ecuación en vivo ----------

  let elEcuacion: HTMLDivElement | undefined = $state();

  function texFase(grados: number): string {
    if (grados === 0) return '';
    return ` + ${numeroTex(grados / 180, 2)}\\pi`;
  }

  const tex = $derived.by(() => {
    if (notas.length === 0) return 'x(t) = 0';
    const real = notas
      .map((n) => `${numeroTex(n.amplitud)}\\cos(2\\pi\\cdot ${numeroTex(frecuenciaDeNota(n.nota))}\\,t${texFase(n.faseGrados)})`)
      .join(' + ');
    if (vista === 'fasor') {
      return `x(t) = ${real} = \\operatorname{Re}\\Big\\{\\textstyle\\sum_k A_k e^{j(2\\pi f_k t + \\varphi_k)}\\Big\\}`;
    }
    const par = notas
      .map((n) => {
        const arg = `2\\pi\\cdot ${numeroTex(frecuenciaDeNota(n.nota))}\\,t${texFase(n.faseGrados)}`;
        const mitad = numeroTex(n.amplitud / 2);
        return `${mitad}\\,e^{j(${arg})} + ${mitad}\\,e^{-j(${arg})}`;
      })
      .join(' + ');
    return `\\begin{aligned} x(t) &= ${real} \\\\ &= ${par} \\end{aligned}`;
  });

  $effect(() => {
    if (elEcuacion) katex.render(tex, elEcuacion, { displayMode: true, throwOnError: false });
  });

  // ---------- Gráficas ----------

  let canvasPlano: HTMLCanvasElement | undefined = $state();
  let canvasTiempo: HTMLCanvasElement | undefined = $state();
  let canvasEspectro: HTMLCanvasElement | undefined = $state();
  let elExperimento: HTMLElement | undefined = $state();

  /** Tiempo real simulado, en segundos. Avanza en cámara lenta. */
  let tReal = 0;

  function colorDe(i: number) {
    return COLORES_FASOR[i % COLORES_FASOR.length];
  }

  function dibujarPlano(L: LienzoPixel) {
    const c = (L.ancho - 1) / 2;
    const escala = (c - 6) / Math.max(1, sumaAmplitudes);
    const aPx = (re: number, im: number) => [c + re * escala, c - im * escala] as const;

    L.limpiar(PALETA.fondo);
    L.linea(0, c, L.ancho - 1, c, PALETA.rejilla);
    L.linea(c, 0, c, L.alto - 1, PALETA.rejilla);
    L.circulo(c, c, escala, PALETA.rejilla, true);
    L.texto('RE', L.ancho - 2, c + 3, PALETA.tenue, 'der');
    L.texto('IM', c + 3, 2, PALETA.tenue);

    let re = 0;
    let im = 0;
    const flecha = (dRe: number, dIm: number, color: string) => {
      const [x0, y0] = aPx(re, im);
      re += dRe;
      im += dIm;
      const [x1, y1] = aPx(re, im);
      L.linea(x0, y0, x1, y1, color);
      L.rect(x1 - 1, y1 - 1, 2, 2, color);
    };

    fasores.forEach((f, i) => {
      const th = angulo(f, tReal);
      if (vista === 'fasor') {
        flecha(f.amplitud * Math.cos(th), f.amplitud * Math.sin(th), colorDe(i).vivo);
      } else {
        const m = f.amplitud / 2;
        flecha(m * Math.cos(th), m * Math.sin(th), colorDe(i).vivo);
        flecha(m * Math.cos(-th), m * Math.sin(-th), colorDe(i).apagado);
      }
    });

    // Proyección sobre el eje real: x(t).
    const [xs, ys] = aPx(re, im);
    const [xr, yr] = aPx(re, 0);
    if (vista === 'fasor') L.linea(xs, ys, xr, yr, PALETA.texto, true);
    L.rect(xr - 1, yr - 1, 3, 3, PALETA.texto);
  }

  function dibujarTiempo(L: LienzoPixel) {
    const medio = Math.floor(L.alto / 2) - 3;
    const escalaY = (medio - 4) / Math.max(1, sumaAmplitudes);
    const inicio = Math.floor(tReal / VENTANA) * VENTANA;
    const yDe = (x: number) => medio - x * escalaY;
    const tDe = (col: number) => inicio + (col / (L.ancho - 1)) * VENTANA;

    L.limpiar(PALETA.fondo);
    L.linea(0, medio, L.ancho - 1, medio, PALETA.rejilla);

    // Componentes individuales, apagados, si hay más de una.
    if (fasores.length > 1) {
      fasores.forEach((f, i) => {
        let yPrev = yDe(valor([f], tDe(0)));
        for (let col = 1; col < L.ancho; col++) {
          const y = yDe(valor([f], tDe(col)));
          L.linea(col - 1, yPrev, col, y, colorDe(i).apagado);
          yPrev = y;
        }
      });
    }

    // Suma.
    let yPrev = yDe(valor(fasores, tDe(0)));
    for (let col = 1; col < L.ancho; col++) {
      const y = yDe(valor(fasores, tDe(col)));
      L.linea(col - 1, yPrev, col, y, PALETA.texto);
      yPrev = y;
    }

    // Cursor del instante actual.
    const colCursor = ((tReal - inicio) / VENTANA) * (L.ancho - 1);
    L.linea(colCursor, 8, colCursor, L.alto - 9, PALETA.tenue, true);
    L.rect(colCursor - 1, yDe(valor(fasores, tReal)) - 1, 3, 3, PALETA.texto);

    // Etiquetas al final, encima de las curvas.
    L.etiqueta('X(T)', 2, 2, PALETA.tenue, PALETA.fondo);
    L.etiqueta('+0 MS', 2, L.alto - 6, PALETA.tenue, PALETA.fondo);
    L.etiqueta(`+${VENTANA * 1000} MS`, L.ancho - 2, L.alto - 6, PALETA.tenue, PALETA.fondo, 'der');
  }

  function dibujarEspectro(L: LienzoPixel) {
    const base = L.alto - 10;
    const c = Math.floor(L.ancho / 2);
    const fMax = Math.max(600, Math.ceil((Math.max(0, ...fasores.map((f) => f.frecuencia)) * 1.15) / 100) * 100);
    const xDe = (f: number) => c + (f / fMax) * (c - 4);
    const alturaUnidad = base - 12; // altura de una línea con |D| = 1

    L.limpiar(PALETA.fondo);
    L.linea(0, base, L.ancho - 1, base, PALETA.rejilla);
    L.linea(c, 8, c, base, PALETA.rejilla, true);
    L.etiqueta('|D(F)|', 2, 2, PALETA.tenue, PALETA.fondo);
    L.etiqueta('F (HZ)', L.ancho - 2, 2, PALETA.tenue, PALETA.fondo, 'der');
    L.texto('0', c, base + 3, PALETA.tenue, 'centro');

    const ocupado: [number, number][] = [[c - 4, c + 4]];
    for (const linea of espectroBilateral(fasores)) {
      const x = Math.round(xDe(linea.frecuencia));
      const h = Math.max(1, magnitud(linea.coeficiente) * alturaUnidad);
      // Color del fasor que aporta esta línea (el primero de esa frecuencia).
      const i = fasores.findIndex((f) => Math.abs(Math.abs(linea.frecuencia) - f.frecuencia) < 1e-9);
      const color = linea.frecuencia > 0 ? colorDe(i).vivo : colorDe(i).apagado;
      L.rect(x - 1, base - h, 3, h, color);
      L.rect(x - 2, base - h - 1, 5, 2, color);

      const etiqueta = numero(linea.frecuencia, 0);
      const w = etiqueta.length * 4;
      const [a, b] = [x - w / 2, x + w / 2];
      if (ocupado.every(([o0, o1]) => b < o0 - 1 || a > o1 + 1)) {
        L.texto(etiqueta, x, base + 3, PALETA.tenue, 'centro');
        ocupado.push([a, b]);
      }
    }
  }

  onMount(() => {
    const plano = new LienzoPixel(canvasPlano!, 121, 121);
    const tiempo = new LienzoPixel(canvasTiempo!, 241, 68);
    const espectro = new LienzoPixel(canvasEspectro!, 241, 52);

    animando = !matchMedia('(prefers-reduced-motion: reduce)').matches;

    let visible = true;
    const observador = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    observador.observe(elExperimento!);

    let ultimo = performance.now();
    let cuadro = 0;
    const paso = (ahora: number) => {
      const dt = Math.min(0.1, (ahora - ultimo) / 1000);
      ultimo = ahora;
      if (visible) {
        if (animando) tReal += dt / CAMARA_LENTA;
        dibujarPlano(plano);
        dibujarTiempo(tiempo);
        dibujarEspectro(espectro);
      }
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);

    return () => {
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      detener();
    };
  });

  // ---------- Audio ----------

  let fuente: FuenteFasores | null = null;

  function enviarAudio() {
    fuente?.configurar(fasores, 1 / Math.max(1, sumaAmplitudes));
  }

  async function alternarSonido() {
    if (sonando) {
      detener();
      return;
    }
    sonando = true;
    tomarSalida(titulo, detener);
    const nueva = await FuenteFasores.crear();
    if (!sonando) {
      // Se detuvo mientras el worklet cargaba.
      nueva.detener();
      return;
    }
    fuente = nueva;
    enviarAudio();
  }

  function detener() {
    sonando = false;
    fuente?.detener();
    fuente = null;
    liberarSalida(detener);
  }

  $effect(() => {
    // Reenvía la configuración cuando cambian las notas.
    void fasores;
    if (sonando) enviarAudio();
  });

  // ---------- Controles ----------

  function cargarPreset(p: NombrePreset) {
    notas = clonar(PRESETS[p].notas);
  }

  function agregar() {
    if (notas.length >= maxFasores) return;
    const ultima = notas.at(-1)?.nota ?? 60;
    notas.push({ nota: Math.min(NOTA_MAX, ultima + 4), amplitud: 0.6, faseGrados: 0 });
  }

  function quitar(i: number) {
    notas.splice(i, 1);
  }

  function guardarSenal() {
    miSenal.set(clonar(notas));
    avisoGuardado = '✓ Guardada';
    setTimeout(() => (avisoGuardado = ''), 2500);
  }

  function usarSenal() {
    if ($miSenal) notas = clonar($miSenal).slice(0, maxFasores);
  }
</script>

<section class="experimento" data-experimento bind:this={elExperimento} aria-label={titulo}>
  <header class="cabecera">
    <h3>{titulo}</h3>
    <span class="lento" title="El audio suena en tiempo real; solo la animación va en cámara lenta.">
      Animación ×{CAMARA_LENTA} más lenta
    </span>
  </header>

  <div class="cuerpo" class:bloqueado aria-hidden={bloqueado}>
    <div class="paneles">
      <canvas class="plano" bind:this={canvasPlano} aria-label="Plano complejo con los fasores girando"></canvas>
      <div class="derecha">
        <canvas bind:this={canvasTiempo} aria-label="Señal x(t) durante 10 ms"></canvas>
        <canvas bind:this={canvasEspectro} aria-label="Espectro bilateral"></canvas>
      </div>
    </div>

    <div class="ecuacion" bind:this={elEcuacion} aria-live="polite"></div>

    <div class="tabla-notas">
      <table class="notas">
        <thead>
          <tr><th></th><th>Nota</th><th>Amplitud A</th><th>Fase φ</th><th>f · ω</th><th></th></tr>
        </thead>
        <tbody>
          {#each notas as n, i (i)}
            <tr>
              <td><span class="muestra" style:background={colorDe(i).vivo}></span></td>
              <td>
                <select bind:value={n.nota} aria-label="Nota {i + 1}">
                  {#each NOTAS as m}<option value={m}>{nombreDeNota(m)}</option>{/each}
                </select>
              </td>
              <td>
                <input type="range" min="0" max="1" step="0.05" bind:value={n.amplitud} aria-label="Amplitud {i + 1}" />
                <output>{numero(n.amplitud)}</output>
              </td>
              <td>
                <input type="range" min="0" max="360" step="15" bind:value={n.faseGrados} aria-label="Fase {i + 1}" />
                <output>{n.faseGrados}°</output>
              </td>
              <td class="frecuencia">
                {numero(frecuenciaDeNota(n.nota))} Hz · <span>{numero(2 * Math.PI * frecuenciaDeNota(n.nota), 0)} rad/s</span>
              </td>
              <td>
                {#if notas.length > 1}
                  <button type="button" class="icono" onclick={() => quitar(i)} aria-label="Quitar nota {i + 1}">×</button>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#each avisos as aviso}<p class="aviso">{aviso}</p>{/each}
    </div>

    <div class="acciones">
      <button type="button" class="principal" data-escuchar onclick={alternarSonido} aria-pressed={sonando}>
        {sonando ? '■ Detener' : '▶ Escuchar'}
      </button>
      <button type="button" class="secundario" onclick={() => (animando = !animando)} aria-pressed={!animando}>
        {animando ? 'Pausar animación' : 'Animar'}
      </button>
      {#if notas.length < maxFasores}
        <button type="button" class="secundario" onclick={agregar}>+ Nota</button>
      {/if}
      {#if cambiarVista}
        <fieldset class="vista">
          <legend>Vista</legend>
          <label><input type="radio" bind:group={vista} value="fasor" /> Un fasor por nota</label>
          <label><input type="radio" bind:group={vista} value="par" /> Par conjugado</label>
        </fieldset>
      {/if}
    </div>

    <div class="acciones">
      {#if presets.length > 0}
        <span class="presets">
          Probar:
          {#each presets as p}
            <button type="button" class="secundario" onclick={() => cargarPreset(p)}>{PRESETS[p].nombre}</button>
          {/each}
        </span>
      {/if}
      <span class="senal">
        <button type="button" class="secundario" onclick={guardarSenal}>{avisoGuardado || 'Guardar como mi señal'}</button>
        {#if $miSenal}
          <button type="button" class="secundario" onclick={usarSenal}>Usar mi señal</button>
        {/if}
      </span>
    </div>
  </div>

  {#if bloqueado}
    <div class="velo">
      <p>Primero responde la predicción de la izquierda. Así sabrás qué esperar antes de oírlo.</p>
      <button type="button" class="secundario" onclick={() => (saltarBloqueo = true)}>Ver sin predecir</button>
    </div>
  {/if}
</section>

<style>
  /* Llena la columna del experimento (760 a 1100 px de ancho) sin desbordar. */
  .experimento {
    position: relative;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    gap: 10px;
    height: 100%;
    border: 2px solid var(--rejilla);
    background: var(--panel);
    padding: 12px 14px;
    box-shadow: 4px 4px 0 var(--sombra);
  }
  .cabecera {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem;
  }
  h3 {
    margin: 0;
    font-family: var(--fuente-pixel);
    font-size: 0.65rem;
    color: var(--acento-1);
  }
  .lento { color: var(--tenue); font-size: 0.8rem; }
  .cuerpo {
    display: grid;
    grid-template-rows: auto 78px minmax(0, 1fr) auto auto;
    gap: 8px;
    min-height: 0;
  }
  .paneles {
    display: grid;
    grid-template-columns: 32% minmax(0, 1fr);
    gap: 12px;
    align-items: start;
  }
  .derecha { display: grid; gap: 10px; }
  canvas {
    display: block;
    width: 100%;
    height: auto;
    image-rendering: pixelated;
    border: 2px solid var(--rejilla);
  }
  .ecuacion {
    overflow-x: auto;
    overflow-y: hidden;
    display: grid;
    align-items: center;
    border-top: 2px dashed var(--rejilla);
    border-bottom: 2px dashed var(--rejilla);
  }
  .ecuacion :global(.katex-display) { margin: 0; }
  .ecuacion :global(.katex) { font-size: 1em; }
  .tabla-notas { min-height: 0; overflow: hidden; }
  .notas { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
  .notas th { text-align: left; color: var(--tenue); font-weight: 400; padding: 0 0.25rem 0.2rem; }
  .notas td { padding: 0.15rem 0.25rem; vertical-align: middle; height: 34px; }
  .notas input[type='range'] { width: 6rem; vertical-align: middle; }
  .notas output { display: inline-block; min-width: 2.5rem; font-variant-numeric: tabular-nums; }
  .notas select { padding: 0.1rem 0.3rem; }
  .muestra { display: inline-block; width: 12px; height: 12px; }
  .frecuencia { font-variant-numeric: tabular-nums; white-space: nowrap; }
  .frecuencia span { color: var(--tenue); }
  .acciones {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 36px;
  }
  .acciones button { padding: 0.3rem 0.7rem; font-size: 0.85rem; }
  .vista { border: 0; padding: 0; margin: 0 0 0 auto; display: inline-flex; gap: 0.75rem; align-items: center; font-size: 0.85rem; }
  .vista legend { float: left; color: var(--tenue); margin-right: 0.25rem; }
  .presets { display: inline-flex; gap: 0.4rem; align-items: center; color: var(--tenue); font-size: 0.85rem; }
  .senal { display: inline-flex; gap: 0.4rem; margin-left: auto; }
  .aviso { color: var(--alerta); margin: 0.25rem 0 0; font-size: 0.85rem; }
  .bloqueado { filter: blur(3px) grayscale(0.6); pointer-events: none; user-select: none; }
  .velo {
    position: absolute;
    inset: 44px 14px 14px;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.75rem;
    text-align: center;
    background: color-mix(in srgb, var(--fondo) 80%, transparent);
    padding: 1rem;
  }
  .velo p { max-width: 32ch; margin: 0; font-weight: 700; }
</style>
