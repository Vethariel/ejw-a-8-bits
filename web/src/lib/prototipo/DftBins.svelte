<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { binsDft, hann, muestrasTonos } from '#lib/dsp/transformada.ts';
  import { audioTaller } from './audio';
  import { hercios } from './hercios';
  import Perilla from './Perilla.svelte';
  import type { EstadoDft } from './taller';

  // Los bins de la DFT (objetivo 3.3): N muestras de uno o dos tonos, tomadas
  // a f_s = 8000 Hz, y sus bins f_k = k·f_s/N. Un tono que cae justo en un bin
  // da una sola barra; uno que cae entre dos se reparte (fuga espectral). La
  // ventana de Hann reduce la fuga lejos del tono, a cambio de ensanchar el pico.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoDft } = $props();
  const b = $derived(estado.bins);

  const FS = 8000;
  const A = 0.3;
  const N_MIN = 3;
  const N_MAX = 10;
  const deltaF = $derived(FS / b.N);
  const tonos = $derived([{ f: b.f, A }, ...(b.segundo ? [{ f: b.f2, A }] : [])]);
  const x = $derived(muestrasTonos(tonos, FS, b.N));
  const ventana = $derived(b.hann ? hann(b.N) : undefined);
  const bins = $derived(binsDft(x, ventana));

  const F_MIN = 40;
  const F_MAX = 3960;
  const aPerillaF = (f: number) => Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN);
  const aF = (v: number) => Math.round(F_MIN * Math.pow(F_MAX / F_MIN, v));
  const numero = (n: number, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });

  function fijarF(campo: 'f' | 'f2', v: number) {
    b[campo] = Math.min(F_MAX, Math.max(F_MIN, v));
    onaccion(`dft.${campo === 'f' ? 'tono' : 'tono2'}`);
  }
  /** Lleva el tono al centro del bin más cercano: el pico queda en una sola barra. */
  function alBin() {
    audioTaller.clic(true);
    b.f = Math.max(1, Math.round(b.f / deltaF)) * deltaF;
    onaccion('dft.al_bin');
  }

  // ── Pantallas ─────────────────────────────────────────────────────────
  const W = 384;
  const HA = 98;
  const HB = 140;
  let arriba: HTMLCanvasElement | undefined = $state();
  let abajo: HTMLCanvasElement | undefined = $state();

  $effect(() => {
    const ctx = arriba?.getContext('2d');
    if (!ctx) return;
    void [x, ventana];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HA);
    const yc = HA / 2;
    const yDe = (v: number) => yc - (v / (2 * A + 0.05)) * (HA / 2 - 6);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, yc, W, 1);
    const paso = W / b.N;
    // La señal continua, tenue; encima, las muestras.
    ctx.strokeStyle = '#8f8ab0';
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let px = 0; px <= W; px += 0.5) {
      const t = px / paso / FS;
      const v = tonos.reduce((s, tn) => s + tn.A * Math.cos(2 * Math.PI * tn.f * t), 0);
      if (px === 0) ctx.moveTo(px, yDe(v));
      else ctx.lineTo(px, yDe(v));
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (ventana) {
      ctx.strokeStyle = '#ffd23f';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let n = 0; n < b.N; n++) ctx.lineTo(n * paso, yDe(ventana[n] * (2 * A)));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (let n = 0; n < b.N; n++) {
      const v = x[n] * (ventana ? ventana[n] : 1);
      const px = Math.round(n * paso);
      const y = Math.round(yDe(v));
      ctx.fillStyle = '#3ee0d0';
      if (b.N <= 128) ctx.fillRect(px, Math.min(y, yc), 1, Math.abs(y - yc));
      ctx.fillRect(px - (b.N <= 128 ? 1 : 0), y - (b.N <= 128 ? 1 : 0), b.N <= 128 ? 3 : 1, b.N <= 128 ? 3 : 1);
    }
  });

  const xBin = (k: number) => ((k + 0.5) / (b.N / 2 + 1)) * W;
  $effect(() => {
    const ctx = abajo?.getContext('2d');
    if (!ctx) return;
    void [bins, b.f, b.f2, b.segundo];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HB);
    const base = HB - 18;
    const tope = Math.max(A * 1.15, Math.max(...bins) * 1.05);
    const yDe = (v: number) => base - (v / tope) * (base - 8);
    ctx.fillStyle = '#3a3560';
    ctx.fillRect(0, Math.round(yDe(A)), W, 1);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, base, W, 1);
    const ancho = W / (b.N / 2 + 1);
    bins.forEach((v, k) => {
      const h = base - yDe(v);
      ctx.fillStyle = '#3ee0d0';
      ctx.fillRect(Math.round(k * ancho + (ancho > 4 ? 1 : 0)), Math.round(base - h), Math.max(1, Math.round(ancho) - (ancho > 4 ? 2 : 0)), Math.round(h));
    });
    // Dónde está de verdad cada tono: no siempre en un bin.
    const marca = (f: number, color: string) => {
      ctx.fillStyle = color;
      const px = Math.round(((f / deltaF + 0.5) / (b.N / 2 + 1)) * W);
      for (let y = 0; y < base; y += 4) ctx.fillRect(px, y, 1, 2);
    };
    marca(b.f, '#ffd23f');
    if (b.segundo) marca(b.f2, '#ff5ca8');
  });

  /** Unas cuantas frecuencias de bin, rotuladas bajo las barras. */
  const marcasK = $derived.by(() => {
    const total = b.N / 2;
    const pasos = Math.max(1, Math.round(total / 8));
    const ks: number[] = [];
    for (let k = 0; k <= total; k += pasos) ks.push(k);
    return ks;
  });

  // ── Sonido: los tonos de prueba ───────────────────────────────────────
  let sonando = $state(false);
  const paraAudio = $derived(tonos.map((t) => ({ f: t.f, A: t.A, psi: 0 })));
  async function tocar() {
    await audioTaller.iniciar();
    if (audioTaller.fuente === 'fasores') audioTaller.pararFasores();
    else audioTaller.tocarFasores([...paraAudio, ...(paraAudio.length < 2 ? [{ f: b.f2, A: 0, psi: 0 }] : [])]);
    onaccion('dft.bins.tocar');
  }
  $effect(() => {
    void paraAudio;
    if (sonando) audioTaller.ajustarFasores([...paraAudio, ...(paraAudio.length < 2 ? [{ f: b.f2, A: 0, psi: 0 }] : [])]);
  });
  let raf = 0;
  onMount(() => {
    const leer = () => {
      sonando = audioTaller.fuente === 'fasores';
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    audioTaller.pararFasores();
  });

  // ── La pizarra ────────────────────────────────────────────────────────
  const tex = (n: number, d = 0) => numero(n, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const kTono = $derived(b.f / deltaF);
  const enBin = $derived(Math.abs(kTono - Math.round(kTono)) < 1e-9);
  const formula = $derived(
    [
      `X_k = \\sum_{n=0}^{N-1} x_n\\, e^{-j2\\pi kn/N}`,
      `\\Delta f = \\tfrac{f_s}{N} = \\tfrac{${tex(FS)}}{${b.N}} = ${tex(deltaF, deltaF < 10 ? 2 : 1)}\\text{ Hz}`,
      `f_k = k\\,\\Delta f;\\ \\ \\tfrac{f}{\\Delta f} = ${tex(kTono, 2)}`,
      enBin ? `\\text{cae en el bin } ${Math.round(kTono)}\\text{: una sola barra}` : `\\text{entre el ${Math.floor(kTono)} y el ${Math.floor(kTono) + 1}: se fuga}`,
    ].map((l) => katex.renderToString(l, { throwOnError: false })),
  );
</script>

<div class="dft-arriba fosforo" data-ancla="dft.muestras">
  <canvas bind:this={arriba} width={W} height={HA}></canvas>
  <span class="dft-rotulo" style:left="8px" style:top="4px">{b.N} muestras a f_s = 8000 Hz ({numero((b.N / FS) * 1000, 1)} ms){b.hann ? ' · con ventana de Hann' : ''}</span>
</div>
<div class="dft-barra"></div>
<div class="dft-abajo fosforo" data-ancla="dft.bins">
  <canvas bind:this={abajo} width={W} height={HB}></canvas>
  {#each marcasK as k (k)}
    <span class="dft-rotulo" style:left="{xBin(k) * 2 - 14}px" style:top="250px">{k === 0 ? '0' : hercios(k * deltaF)}</span>
  {/each}
  <span class="dft-rotulo" style:left="8px" style:top="4px">|X_k|, de k = 0 a N/2 · punteado: dónde está el tono</span>
</div>

<div class="dft-pizarra" data-ancla="formula">
  {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
</div>

<div class="dft-tablero">
  <div class="dft-par">
    <div data-ancla="dft.tono">
      <Perilla valor={aPerillaF(b.f)} paso={0.005} etiqueta="TONO" lectura={hercios(b.f)} oncambio={(v) => fijarF('f', aF(v))} />
      <input class="dft-exacto" type="number" min={F_MIN} max={F_MAX} step="any" value={b.f} aria-label="Frecuencia del tono, exacta" onchange={(e) => fijarF('f', Number(e.currentTarget.value) || b.f)} />
    </div>
    <div data-ancla="dft.N">
      <Perilla valor={(Math.log2(b.N) - N_MIN) / (N_MAX - N_MIN)} paso={1 / (N_MAX - N_MIN)} etiqueta="N" lectura="N = {b.N}" oncambio={(v) => { b.N = 2 ** (N_MIN + Math.round(v * (N_MAX - N_MIN))); onaccion('dft.N'); }} />
    </div>
  </div>
  <div class="dft-par">
    <div class="dft-palanca">
      <button type="button" class="palanca" class:abajo={b.segundo} aria-pressed={b.segundo} data-ancla="dft.segundo" onclick={() => { audioTaller.clic(true); b.segundo = !b.segundo; onaccion('dft.segundo'); }} aria-label="Segundo tono"><span></span></button>
      <span class="etiqueta">2.º TONO</span>
      <span class="lectura">{b.segundo ? 'sí' : 'no'}</span>
    </div>
    <div data-ancla="dft.tono2" style:opacity={b.segundo ? 1 : 0.35} style:pointer-events={b.segundo ? 'auto' : 'none'}>
      <Perilla valor={aPerillaF(b.f2)} paso={0.005} etiqueta="TONO 2" lectura={hercios(b.f2)} oncambio={(v) => fijarF('f2', aF(v))} />
    </div>
  </div>
  <div class="dft-par">
    <div class="dft-palanca">
      <button type="button" class="palanca" class:abajo={b.hann} aria-pressed={b.hann} data-ancla="dft.ventana" onclick={() => { audioTaller.clic(true); b.hann = !b.hann; onaccion('dft.ventana'); }} aria-label="Ventana de Hann"><span></span></button>
      <span class="etiqueta">VENTANA</span>
      <span class="lectura">{b.hann ? 'Hann' : 'rectangular'}</span>
    </div>
    <button type="button" class="boton-laton" style:align-self="center" data-ancla="dft.al_bin" onclick={alBin}>AL BIN</button>
  </div>
  <button type="button" class="boton-laton dft-boton" data-ancla="dft.bins.tocar" aria-pressed={sonando} onclick={tocar}>
    <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'CALLAR' : 'TOCAR'}
  </button>
</div>
