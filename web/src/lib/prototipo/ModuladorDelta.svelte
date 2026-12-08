<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { cuantizarSenal } from '#lib/dsp/cuantizacion.ts';
  import { granular, modularDelta, reconstruirDelta, snr, sobrecarga, type Delta } from '#lib/dsp/delta.ts';
  import { audioTaller } from './audio';
  import { leerCancion, muestrasCancion, PARTITURAS } from './cancion';
  import { hercios } from './hercios';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import type { EstadoDelta } from './taller';
  import './mesa-ancha.css';

  // La octava mesa (herramientas.md, «Módulo 7 — Modulador delta»): arriba,
  // la señal y la escalera de ±E, con la sobrecarga de pendiente y el ruido
  // granular resaltados y el tren de bits debajo; abajo a la izquierda, la
  // pendiente contra E·f_s; a la derecha, el tren de bits frente al de PCM a la
  // misma tasa. Se oye lo que reconstruye el receptor.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoDelta } = $props();

  const fm = $derived(audioTaller.frecuenciaMuestreo);
  const VOLUMEN = 0.6;
  const A_TONO = 0.5;
  const BITS_PCM = 8;

  // ── Las fuentes ───────────────────────────────────────────────────────
  const cancion = leerCancion()?.notas.length ? leerCancion()! : { notas: PARTITURAS[0].notas };
  let voz = $state.raw<Float32Array | null>(null);
  let grabando = $state(false);
  let errorMic = $state<string | null>(null);

  /** Un golpe de percusión: silencio, un ataque seco que cae de 150 a 55 Hz, y silencio otra vez. */
  function golpe(): Float32Array {
    const x = new Float32Array(Math.round(fm));
    const inicio = Math.round(0.3 * fm);
    for (let k = 0; k < 0.35 * fm; k++) {
      const t = k / fm;
      const f = 55 + 95 * Math.exp(-t / 0.03);
      const fase = 2 * Math.PI * (55 * t + 95 * 0.03 * (1 - Math.exp(-t / 0.03)));
      x[inicio + k] = 0.8 * Math.exp(-t / 0.09) * Math.sin(fase) + (k < 0.004 * fm ? 0.3 * (Math.random() * 2 - 1) * (1 - k / (0.004 * fm)) : 0);
      void f;
    }
    return x;
  }
  function normalizar(x: Float32Array, pico = 0.8): Float32Array {
    let m = 0;
    for (const v of x) m = Math.max(m, Math.abs(v));
    return m > 0 ? x.map((v) => (v / m) * pico) : x;
  }
  function original(): Float32Array | null {
    if (estado.fuente === 'tono') {
      const f = Math.round(estado.f);
      return Float32Array.from({ length: Math.round(fm) }, (_, k) => A_TONO * Math.cos((2 * Math.PI * f * k) / fm));
    }
    if (estado.fuente === 'golpe') return golpe();
    if (estado.fuente === 'cancion') return normalizar(muestrasCancion(cancion.notas, fm));
    return voz;
  }
  async function grabar() {
    errorMic = null;
    grabando = true;
    audioTaller.pararVentana();
    try {
      voz = normalizar(await audioTaller.grabarMicrofono(2));
      procesar();
    } catch {
      errorMic = 'El navegador no dio permiso para usar el micrófono.';
    } finally {
      grabando = false;
    }
    onaccion('delta.grabar');
  }

  // ── El proceso ────────────────────────────────────────────────────────
  type Resultado = {
    x: Float32Array;
    d: Delta;
    y: Float32Array;
    snrDelta: number;
    snrPcm: number;
    inicio: number;
    largo: number;
    sobre: Uint8Array;
    gran: Uint8Array;
  };
  let datos = $state.raw<Resultado | null>(null);
  const corteReceptor = $derived(Math.min(8000, 0.2 * estado.fs));
  function procesar() {
    const x = original();
    if (!x) {
      datos = null;
      return;
    }
    const d = modularDelta(x, fm, estado.fs, estado.E);
    const y = reconstruirDelta(d.escalera, estado.fs, fm, x.length, corteReceptor);
    // PCM a la misma tasa de bits: 8 bits por muestra a f_s/8.
    const fsPcm = estado.fs / BITS_PCM;
    const muestrasPcm = Float32Array.from({ length: Math.floor((x.length / fm) * fsPcm) }, (_, n) => x[Math.min(x.length - 1, Math.round((n / fsPcm) * fm))]);
    let pico = 1e-9;
    for (const v of muestrasPcm) pico = Math.max(pico, Math.abs(v));
    const q = cuantizarSenal(muestrasPcm, BITS_PCM, 'uniforme', pico * 1.0001);
    // La ventana que se ve: dos vueltas del tono, o 12 ms alrededor de la pendiente más brava.
    let inicio = 0;
    let largo = Math.round((2 / estado.f) * estado.fs);
    if (estado.fuente !== 'tono') {
      largo = Math.round(0.012 * estado.fs);
      let mejor = 0;
      for (let n = 1; n < d.x.length; n++) {
        const p = Math.abs(d.x[n] - d.x[n - 1]);
        if (p > mejor) [mejor, inicio] = [p, n];
      }
      inicio = Math.max(0, inicio - Math.round(largo * 0.3));
    }
    largo = Math.max(16, Math.min(largo, d.bits.length - inicio - 1));
    const borde = Math.round(0.02 * fm);
    datos = {
      x,
      d,
      y,
      snrDelta: snr(x.subarray(borde, x.length - borde), y.subarray(borde, y.length - borde)),
      snrPcm: snr(muestrasPcm, q),
      inicio,
      largo,
      sobre: sobrecarga(d.x, estado.E),
      gran: granular(d, estado.E),
    };
  }
  let espera: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    void [estado.fuente, estado.E, estado.fs, estado.f, estado.puente, voz];
    clearTimeout(espera);
    espera = setTimeout(() => {
      procesar();
      if (audioTaller.enBucle && datos) audioTaller.tocarBucle(paraOir(), audioTaller.progresoVentana() ?? 0);
    }, 100);
  });
  function paraOir(): Float32Array {
    const d = datos!;
    return (estado.puente ? d.x : d.y).map((v) => v * VOLUMEN);
  }
  let sonando = $state(false);
  async function tocar() {
    await audioTaller.iniciar();
    if (audioTaller.enBucle) audioTaller.pararVentana();
    else {
      if (!datos) procesar();
      if (datos) audioTaller.tocarBucle(paraOir());
    }
    onaccion('delta.tocar');
  }

  // ── Pantallas ─────────────────────────────────────────────────────────
  const W = 384;
  const HA = 98;
  const PW = 186;
  const PH = 140;
  let arriba: HTMLCanvasElement | undefined = $state();
  let pendiente: HTMLCanvasElement | undefined = $state();

  $effect(() => {
    const ctx = arriba?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HA);
    if (!datos) return;
    const { d, inicio, largo, sobre, gran } = datos;
    const xDe = (n: number) => ((n - inicio) / largo) * W;
    let tope = 1e-3;
    for (let n = inicio; n <= inicio + largo; n++) tope = Math.max(tope, Math.abs(d.x[n]), Math.abs(d.escalera[n]));
    tope *= 1.1;
    const yc = 36;
    const y = (v: number) => yc - (v / tope) * 32;
    // Las zonas: sobrecarga en rosa, granular en ámbar.
    for (let n = inicio; n <= inicio + largo; n++) {
      if (!sobre[n] && !gran[n]) continue;
      ctx.fillStyle = sobre[n] ? 'rgb(255 92 168 / 0.22)' : 'rgb(255 210 63 / 0.18)';
      ctx.fillRect(Math.floor(xDe(n)), 0, Math.max(1, Math.ceil(W / largo)), 70);
    }
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, yc, W, 1);
    ctx.strokeStyle = '#c8c4e8';
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let n = inicio; n <= inicio + largo; n++) {
      if (n === inicio) ctx.moveTo(xDe(n), y(d.x[n]));
      else ctx.lineTo(xDe(n), y(d.x[n]));
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3ee0d0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let n = inicio; n <= inicio + largo; n++) {
      if (n === inicio) ctx.moveTo(xDe(n), y(d.escalera[n]));
      else {
        ctx.lineTo(xDe(n), y(d.escalera[n - 1]));
        ctx.lineTo(xDe(n), y(d.escalera[n]));
      }
    }
    ctx.stroke();
    // El tren de bits, debajo: arriba un 1, abajo un 0.
    ctx.fillStyle = '#3a3560';
    ctx.fillRect(0, 74, W, 1);
    ctx.fillRect(0, 94, W, 1);
    ctx.fillStyle = '#ffd23f';
    const ancho = W / largo;
    for (let n = inicio; n < inicio + largo; n++) {
      const x0 = xDe(n);
      if (d.bits[n]) ctx.fillRect(Math.floor(x0), 77, Math.max(1, Math.floor(ancho) - (ancho > 3 ? 1 : 0)), 8);
      else ctx.fillRect(Math.floor(x0), 89, Math.max(1, Math.floor(ancho) - (ancho > 3 ? 1 : 0)), 2);
    }
  });

  $effect(() => {
    const ctx = pendiente?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    if (!datos) return;
    const { d, inicio, largo } = datos;
    const limite = estado.E * estado.fs;
    const p = Array.from({ length: largo }, (_, k) => Math.abs(d.x[inicio + k + 1] - d.x[inicio + k]) * estado.fs);
    const tope = Math.max(limite, ...p) * 1.15;
    const base = PH - 14;
    const y = (v: number) => base - (v / tope) * (base - 20);
    for (let k = 0; k < largo; k++) {
      const x0 = Math.floor((k / largo) * PW);
      const x1 = Math.max(x0 + 1, Math.floor(((k + 1) / largo) * PW));
      ctx.fillStyle = p[k] > limite ? 'rgb(255 92 168 / 0.8)' : 'rgb(200 196 232 / 0.45)';
      ctx.fillRect(x0, y(p[k]), x1 - x0, base - y(p[k]));
    }
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, base, PW, 1);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(0, Math.round(y(limite)), PW, 1);
  });

  /** Los primeros 48 bits de la ventana, en delta y en PCM (seis muestras de 8 bits). */
  const comparacion = $derived.by(() => {
    if (!datos) return null;
    const { d, inicio } = datos;
    const delta = Array.from(d.bits.subarray(inicio, inicio + 48)).join('');
    const fsPcm = estado.fs / BITS_PCM;
    const t0 = inicio / estado.fs;
    let pico = 1e-9;
    for (const v of d.x) pico = Math.max(pico, Math.abs(v));
    const pcm = Array.from({ length: 6 }, (_, k) => {
      const v = d.x[Math.min(d.x.length - 1, Math.round((t0 + k / fsPcm) * estado.fs))];
      const nivel = Math.min(255, Math.max(0, Math.floor(((v / pico + 1) / 2) * 256)));
      return nivel.toString(2).padStart(8, '0');
    }).join(' ');
    return { delta, pcm };
  });

  let raf = 0;
  onMount(() => {
    const leer = () => {
      sonando = audioTaller.enBucle;
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    clearTimeout(espera);
    audioTaller.pararVentana();
  });

  // ── Controles y pizarra ───────────────────────────────────────────────
  const numero = (n: number, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (n: number, d = 0) => numero(n, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const formula = $derived.by(() => {
    const limite = estado.E * estado.fs;
    const l = [`\\text{sin sobrecarga si } |\\dot m(t)| < E f_s`];
    l.push(`E f_s = ${tex(estado.E, 3)} \\cdot ${tex(estado.fs)} = ${tex(limite)}\\ /\\text{s}`);
    if (estado.fuente === 'tono') {
      const wA = 2 * Math.PI * estado.f * A_TONO;
      l.push(`\\omega A = 2\\pi \\cdot ${tex(estado.f)} \\cdot ${tex(A_TONO, 1)} = ${tex(wA)}\\ /\\text{s}`);
      l.push(wA > limite ? `\\omega A > E f_s\\text{: sobrecarga}` : `\\omega A < E f_s\\text{: la escalera lo sigue}`);
    } else l.push(`\\text{rosa: la pendiente pasa de } E f_s`);
    l.push(`1 \\text{ bit por muestra: } ${tex(estado.fs)}\\text{ bits/s}`);
    return l.map((x) => katex.renderToString(x, { throwOnError: false }));
  });
  const FUENTES: { id: EstadoDelta['fuente']; nombre: string }[] = [
    { id: 'tono', nombre: 'UN TONO' },
    { id: 'golpe', nombre: 'UN GOLPE' },
    { id: 'cancion', nombre: 'LA CANCIÓN' },
    { id: 'voz', nombre: 'TU VOZ' },
  ];
  function elegirFuente(f: EstadoDelta['fuente']) {
    if (f === estado.fuente) return;
    audioTaller.clic(true);
    estado.fuente = f;
    onaccion('delta.fuente');
  }
  const aPerillaE = (e: number) => Math.log(e / 0.002) / Math.log(100);
  const aE = (v: number) => Math.round(0.002 * Math.pow(100, v) * 10000) / 10000;
  const aPerillaFs = (f: number) => Math.log(f / 8000) / Math.log(16);
  const aFs = (v: number) => Math.round((8000 * Math.pow(16, v)) / 1000) * 1000;
  const aPerillaF = (f: number) => Math.log(f / 100) / Math.log(40);
  const aF = (v: number) => Math.round((100 * Math.pow(40, v)) / 10) * 10;
</script>

<div class="mesa-ancha">
  <div class="dft-arriba fosforo" data-ancla="delta.tiempo">
    <canvas bind:this={arriba} width={W} height={HA}></canvas>
    {#if datos}
      <span class="dft-rotulo" style:left="8px" style:top="4px">gris: la señal · cian: la escalera · rosa: sobrecarga · ámbar: granular</span>
      <span class="dft-rotulo" style:right="8px" style:top="4px">{numero((datos.largo / estado.fs) * 1000, 1)} ms · {datos.largo} bits</span>
      <span class="dft-rotulo" style:right="8px" style:top="124px" style:background="#12101f" style:padding="0 4px">abajo, los bits: 1 sube, 0 baja</span>
    {:else}
      <span class="dft-rotulo" style:left="270px" style:top="84px">{grabando ? 'Grabando… habla ahora (2 s): prueba con «pa».' : 'Pulsa GRABAR y di «pa» cerca del micrófono.'}</span>
    {/if}
  </div>
  <div class="dft-barra"></div>
  <div class="panel izq fosforo" data-ancla="delta.pendiente">
    <canvas bind:this={pendiente} width={PW} height={PH}></canvas>
    <span class="dft-rotulo" style:left="8px" style:top="4px">la pendiente |ṁ(t)| y E·f_s (amarillo)</span>
    <span class="dft-rotulo" style:left="8px" style:bottom="4px">rosa: más de un escalón por muestra</span>
  </div>
  <div class="separador"></div>
  <div class="panel der fosforo comparar" data-ancla="delta.pcm">
    <span class="titulo">a la misma tasa: {numero(estado.fs)} bits/s</span>
    {#if comparacion && datos}
      <div class="fila">
        <strong>Delta</strong>
        <span>1 bit × {hercios(estado.fs)}</span>
        <code>{comparacion.delta}</code>
        <span>SNR ≈ {numero(datos.snrDelta, 1)} dB</span>
      </div>
      <div class="fila">
        <strong>PCM</strong>
        <span>{BITS_PCM} bits × {hercios(estado.fs / BITS_PCM)}</span>
        <code>{comparacion.pcm}</code>
        <span>SNR ≈ {numero(datos.snrPcm, 1)} dB{estado.fs / BITS_PCM < 8000 && estado.fuente !== 'tono' ? ' (y con alias: f_s baja)' : ''}</span>
      </div>
    {/if}
  </div>

  <div class="dft-pizarra" data-ancla="formula">
    {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
  </div>

  <div class="dft-tablero">
    <div class="fuentes" role="radiogroup" aria-label="Qué se modula" data-ancla="delta.fuente">
      {#each FUENTES as f (f.id)}
        <button type="button" role="radio" class="dft-fuente" aria-checked={estado.fuente === f.id} onclick={() => elegirFuente(f.id)}>{f.nombre}</button>
      {/each}
    </div>
    <div class="dft-par">
      <div data-ancla="delta.escalon">
        <Perilla valor={aPerillaE(estado.E)} paso={0.01} etiqueta="ESCALÓN" lectura="E = {numero(estado.E, estado.E < 0.01 ? 4 : 3)}" oncambio={(v) => { estado.E = aE(v); onaccion('delta.escalon'); }} />
      </div>
      <div data-ancla="delta.fs">
        <Perilla valor={aPerillaFs(estado.fs)} paso={0.01} etiqueta="MUESTREO" lectura={hercios(estado.fs)} oncambio={(v) => { estado.fs = aFs(v); onaccion('delta.fs'); }} />
      </div>
    </div>
    <div class="dft-par">
      <div data-ancla="delta.tono" style:opacity={estado.fuente === 'tono' ? 1 : 0.35} style:pointer-events={estado.fuente === 'tono' ? 'auto' : 'none'}>
        <Perilla valor={aPerillaF(estado.f)} paso={0.01} etiqueta="TONO" lectura={hercios(estado.f)} oncambio={(v) => { estado.f = aF(v); onaccion('delta.tono'); }} />
      </div>
      <div class="grabar" style:opacity={estado.fuente === 'voz' ? 1 : 0.35} style:pointer-events={estado.fuente === 'voz' ? 'auto' : 'none'}>
        <button type="button" class="boton-laton" data-ancla="delta.grabar" aria-pressed={grabando} disabled={grabando} onclick={grabar}>
          <span class="lucecita" class:encendida={grabando}></span>{grabando ? 'GRABANDO' : 'GRABAR'}
        </button>
        {#if errorMic}<span class="aviso">{errorMic}</span>{/if}
      </div>
    </div>
    <div class="dft-par botones">
      <button type="button" class="boton-laton" data-ancla="delta.tocar" aria-pressed={sonando} disabled={!datos} onclick={tocar}>
        <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'PARAR' : 'TOCAR'}
      </button>
      <button type="button" class="boton-laton" data-ancla="delta.puente" aria-pressed={estado.puente} onclick={() => { audioTaller.clic(true); estado.puente = !estado.puente; onaccion('delta.puente'); }}>
        {estado.puente ? 'MODULAR' : 'SIN MODULAR'}
      </button>
    </div>
  </div>

  <div class="parlante">
    <Parlante {onaccion} />
  </div>
</div>

<style>
  .parlante {
    position: absolute;
    left: 1250px;
    top: 296px;
    width: 264px;
  }
  .panel {
    position: absolute;
    top: 300px;
    width: 372px;
    height: 280px;
  }
  .panel.izq {
    left: 156px;
  }
  .panel.der {
    left: 552px;
  }
  .panel canvas {
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
  .separador {
    position: absolute;
    left: 532px;
    top: 296px;
    width: 16px;
    height: 288px;
    background: #c9a03a;
    box-shadow: inset 2px 0 0 #f0d27a;
  }
  .comparar {
    padding: 12px 14px;
    display: grid;
    align-content: start;
    gap: 14px;
    color: #e8e6f5;
    font-size: 13px;
  }
  .comparar .titulo {
    color: #8f8ab0;
    font-size: 12px;
  }
  .fila {
    display: grid;
    gap: 3px;
  }
  .fila strong {
    color: #3ee0d0;
    font-family: var(--fuente-pixel);
    font-size: 10px;
  }
  .fila code {
    font-size: 12px;
    color: #ffd23f;
    word-break: break-all;
    line-height: 1.3;
  }
  .fuentes {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    width: 208px;
  }
  .grabar {
    display: grid;
    gap: 6px;
    align-content: center;
    width: 112px;
  }
  .grabar .boton-laton {
    justify-content: center;
    font-size: 8px;
  }
  .aviso {
    font-size: 12px;
    font-weight: 700;
    color: var(--t-contorno);
  }
  .botones .boton-laton {
    width: 98px;
    justify-content: center;
    padding: 8px 4px;
    font-size: 8px;
  }
</style>
