<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { audioTaller } from './audio';
  import { leerCancion, muestrasCancion, PARTITURAS } from './cancion';
  import { hercios } from './hercios';
  import Perilla from './Perilla.svelte';
  import type { EstadoDft } from './taller';

  // El espectrograma en vivo (objetivos 3.4 y 3.5): cada columna es la DFT de
  // las últimas N muestras, con el tiempo hacia la derecha y la frecuencia
  // hacia arriba. Más N afina las notas y emborrona los golpes. La fuente es
  // la canción, el generador o el micrófono; el micrófono nunca sale por el
  // parlante.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoDft } = $props();
  const e = $derived(estado.espectro);

  const N_MIN = 8;
  const N_MAX = 14;
  const fs = $derived(audioTaller.frecuenciaMuestreo);
  const numero = (n: number, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });

  // ── Fuentes ───────────────────────────────────────────────────────────
  let sonando = $state(false);
  let escuchando = $state(false);
  let errorMic = $state<string | null>(null);
  let analizador = $state.raw<AnalyserNode | null>(null);
  const cancion = leerCancion()?.notas.length ? leerCancion()! : { notas: PARTITURAS[0].notas };

  async function conectar() {
    if (e.fuente === 'microfono') {
      try {
        analizador = await audioTaller.abrirMicrofono(e.N);
        escuchando = true;
        errorMic = null;
      } catch {
        analizador = null;
        escuchando = false;
        errorMic = 'El navegador no dio permiso para usar el micrófono.';
      }
    } else analizador = audioTaller.analizadorTv(e.N);
  }
  function callar() {
    audioTaller.pararTono();
    audioTaller.pararVentana();
  }
  async function elegirFuente(f: EstadoDft['espectro']['fuente']) {
    if (f === e.fuente) return;
    audioTaller.clic(true);
    callar();
    if (e.fuente === 'microfono') {
      audioTaller.cerrarMicrofono();
      escuchando = false;
    }
    e.fuente = f;
    analizador = null;
    if (audioTaller.ctx) await conectar();
    onaccion(`dft.fuente.${f}`);
  }
  async function alternar() {
    await audioTaller.iniciar();
    if (e.fuente === 'microfono') {
      if (escuchando) {
        audioTaller.cerrarMicrofono();
        escuchando = false;
        analizador = null;
      } else await conectar();
    } else if (sonando) callar();
    else {
      await conectar();
      if (e.fuente === 'cancion') audioTaller.tocarBucle(muestrasCancion(cancion.notas, audioTaller.frecuenciaMuestreo));
      else audioTaller.tocarTono(e.f, 0.3);
    }
    onaccion('dft.espectro.tocar');
  }
  $effect(() => {
    void e.N;
    if (analizador) analizador.fftSize = e.N;
  });
  $effect(() => {
    if (e.fuente === 'generador' && sonando) audioTaller.ajustarTono(e.f, 0.3);
  });

  // ── El dibujo ─────────────────────────────────────────────────────────
  const W = 384;
  const H = 244;
  const F_BAJA = 40;
  const F_ALTA = $derived(e.log ? 12000 : 6000);
  let lienzo: HTMLCanvasElement | undefined = $state();
  /** Frecuencia de cada fila, de arriba abajo. */
  const frecuenciaFila = (y: number, log: boolean, alta: number) => (log ? F_BAJA * Math.pow(alta / F_BAJA, 1 - y / H) : alta * (1 - y / H));
  // Colores: de negro azulado a violeta, cian y amarillo.
  const PALETA = Array.from({ length: 256 }, (_, k) => {
    const v = k / 255;
    const tramos: [number, number, number][] = [
      [18, 16, 31],
      [74, 40, 120],
      [62, 224, 208],
      [255, 210, 63],
      [255, 250, 230],
    ];
    const x = v * (tramos.length - 1);
    const i = Math.min(tramos.length - 2, Math.floor(x));
    const f = x - i;
    return tramos[i].map((c, j) => Math.round(c + (tramos[i + 1][j] - c) * f)) as [number, number, number];
  });
  const DB_MIN = -110;
  const DB_MAX = -25;
  let datos = new Float32Array(16384);
  let raf = 0;
  function columna(ctx: CanvasRenderingContext2D) {
    // La pantalla corre un píxel a la izquierda; la columna nueva entra por la derecha.
    ctx.drawImage(ctx.canvas, 1, 0, W - 1, H, 0, 0, W - 1, H);
    const img = ctx.createImageData(1, H);
    if (analizador) {
      const nBins = analizador.frequencyBinCount;
      if (datos.length < nBins) datos = new Float32Array(nBins);
      analizador.getFloatFrequencyData(datos.subarray(0, nBins));
      const df = audioTaller.frecuenciaMuestreo / analizador.fftSize;
      for (let y = 0; y < H; y++) {
        const k = Math.min(nBins - 1, Math.round(frecuenciaFila(y + 0.5, e.log, F_ALTA) / df));
        const db = datos[k];
        const v = Math.max(0, Math.min(255, Math.round(((db - DB_MIN) / (DB_MAX - DB_MIN)) * 255)));
        const [r, g, b] = PALETA[Number.isFinite(v) ? v : 0];
        img.data.set([r, g, b, 255], y * 4);
      }
    } else for (let y = 0; y < H; y++) img.data.set([...PALETA[0], 255], y * 4);
    ctx.putImageData(img, W - 1, 0);
  }
  onMount(() => {
    const ctx = lienzo?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#12101f';
      ctx.fillRect(0, 0, W, H);
    }
    if (audioTaller.ctx && e.fuente !== 'microfono') void conectar();
    const cuadro = () => {
      sonando = audioTaller.fuente === 'generador' || audioTaller.enBucle;
      if (ctx) columna(ctx);
      raf = requestAnimationFrame(cuadro);
    };
    raf = requestAnimationFrame(cuadro);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    callar();
    audioTaller.cerrarMicrofono();
  });

  const marcasF = $derived(
    (e.log ? [50, 100, 200, 500, 1000, 2000, 5000, 10000] : [0, 1000, 2000, 3000, 4000, 5000]).map((f) => ({
      f,
      y: e.log ? (1 - Math.log(f / F_BAJA) / Math.log(F_ALTA / F_BAJA)) * H * 2 : (1 - f / F_ALTA) * H * 2,
    })),
  );

  // ── La pizarra ────────────────────────────────────────────────────────
  const tex = (n: number, d = 0) => numero(n, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const formula = $derived(
    [
      `\\text{cada columna: } X_k \\text{ de las últimas } N \\text{ muestras}`,
      `N = ${e.N} \\Rightarrow \\Delta f = \\tfrac{f_s}{N} = ${tex(fs / e.N, 1)}\\text{ Hz}`,
      `\\text{la ventana dura } \\tfrac{N}{f_s} = ${tex((e.N / fs) * 1000, 1)}\\text{ ms}`,
      `\\text{más } N\\text{: notas más finas, golpes más borrosos}`,
    ].map((l) => katex.renderToString(l, { throwOnError: false })),
  );
  const FUENTES: { id: EstadoDft['espectro']['fuente']; nombre: string }[] = [
    { id: 'cancion', nombre: 'LA CANCIÓN' },
    { id: 'generador', nombre: 'EL GENERADOR' },
    { id: 'microfono', nombre: 'EL MICRÓFONO' },
  ];
  const F_GEN_MIN = 50;
  const F_GEN_MAX = 8000;
</script>

<div class="dft-todo fosforo" data-ancla="dft.espectrograma">
  <canvas bind:this={lienzo} width={W} height={H}></canvas>
  {#each marcasF as m (m.f)}
    <span class="dft-rotulo" style:left="6px" style:top="{Math.max(0, m.y - 16)}px">{m.f === 0 ? '0' : hercios(m.f)}</span>
  {/each}
  <span class="dft-rotulo" style:right="8px" style:bottom="4px" style:background="#12101f" style:padding="0 4px">el tiempo corre → (unos 6 s de pantalla)</span>
  {#if !analizador && !sonando && !escuchando}
    <span class="dft-rotulo" style:left="300px" style:top="230px">{e.fuente === 'microfono' ? 'Pulsa ESCUCHAR' : 'Pulsa TOCAR'} para empezar.</span>
  {/if}
</div>

<div class="dft-pizarra" data-ancla="formula">
  {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
</div>

<div class="dft-tablero">
  <div class="dft-fuentes" role="radiogroup" aria-label="Fuente del espectrograma" data-ancla="dft.fuente">
    {#each FUENTES as f (f.id)}
      <button type="button" role="radio" class="dft-fuente" aria-checked={e.fuente === f.id} onclick={() => elegirFuente(f.id)}>{f.nombre}</button>
    {/each}
  </div>
  <div class="dft-par">
    <div data-ancla="dft.espectro.N">
      <Perilla valor={(Math.log2(e.N) - N_MIN) / (N_MAX - N_MIN)} paso={1 / (N_MAX - N_MIN)} etiqueta="N" lectura="N = {e.N}" oncambio={(v) => { e.N = 2 ** (N_MIN + Math.round(v * (N_MAX - N_MIN))); onaccion('dft.espectro.N'); }} />
    </div>
    <div class="dft-palanca">
      <button type="button" class="palanca" class:abajo={!e.log} aria-pressed={e.log} data-ancla="dft.eje" onclick={() => { audioTaller.clic(true); e.log = !e.log; onaccion('dft.eje'); }} aria-label="Eje de frecuencias"><span></span></button>
      <span class="etiqueta">EJE</span>
      <span class="lectura">{e.log ? 'log' : 'lineal'}</span>
    </div>
  </div>
  {#if e.fuente === 'generador'}
    <div data-ancla="dft.espectro.tono">
      <Perilla valor={Math.log(e.f / F_GEN_MIN) / Math.log(F_GEN_MAX / F_GEN_MIN)} paso={0.005} etiqueta="TONO" lectura={hercios(e.f)} oncambio={(v) => { e.f = Math.round(F_GEN_MIN * Math.pow(F_GEN_MAX / F_GEN_MIN, v)); onaccion('dft.espectro.tono'); }} />
    </div>
  {/if}
  <button type="button" class="boton-laton dft-boton" data-ancla="dft.espectro.tocar" aria-pressed={sonando || escuchando} onclick={alternar}>
    <span class="lucecita" class:encendida={sonando || escuchando}></span>{e.fuente === 'microfono' ? (escuchando ? 'DEJAR DE ESCUCHAR' : 'ESCUCHAR') : sonando ? 'CALLAR' : 'TOCAR'}
  </button>
  {#if e.fuente === 'microfono'}
    <p class="dft-aviso">{errorMic ?? 'Canta, silba o habla. El micrófono no sale por el parlante.'}</p>
  {/if}
</div>
