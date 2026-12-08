<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { coeficientePulso, transformadaPulso, valorTrenPulsos } from '#lib/dsp/transformada.ts';
  import { audioTaller } from './audio';
  import { hercios } from './hercios';
  import Perilla from './Perilla.svelte';
  import type { EstadoDft } from './taller';

  // El pulso y su sinc (objetivos 3.1 y 3.2): arriba, el tren de pulsos en el
  // tiempo; abajo, sus rayas Dₙ (escaladas por T₀) sobre la curva X(f) del
  // pulso solo. Al alargar el periodo las rayas se juntan hasta llenar la
  // curva; al estirar el pulso la sinc se encoge; al moverlo cambia la fase.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoDft } = $props();
  const p = $derived(estado.pulso);

  const tau = $derived(p.tau / 1000);
  const t0 = $derived(p.t0 / 1000);
  const T0 = $derived(Number.isFinite(p.razon) ? p.razon * tau : Infinity);

  // Perillas: el periodo de 1,25 τ a 32 τ, y al final del recorrido, ∞.
  const R_MIN = 1.25;
  const R_MAX = 32;
  const aPerillaRazon = (r: number) => (Number.isFinite(r) ? (Math.log(r / R_MIN) / Math.log(R_MAX / R_MIN)) * 0.95 : 1);
  const aRazon = (v: number) => (v >= 0.97 ? Infinity : Math.round(R_MIN * Math.pow(R_MAX / R_MIN, Math.min(1, v / 0.95)) * 4) / 4);
  const aPerillaTau = (t: number) => Math.log(t / 0.25) / Math.log(20);
  const aTau = (v: number) => Math.round(0.25 * Math.pow(20, v) * 20) / 20;

  const numero = (x: number, d = 0) => x.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const ms = (s: number) => `${numero(s * 1000, s < 0.001 ? 2 : 1)} ms`;

  // ── Pantallas ─────────────────────────────────────────────────────────
  const W = 384;
  const HA = 98;
  const HB = 140;
  let arriba: HTMLCanvasElement | undefined = $state();
  let abajo: HTMLCanvasElement | undefined = $state();
  /** Media ventana de tiempo de la pantalla de arriba. */
  const ventana = $derived(Number.isFinite(T0) ? Math.min(Math.max(1.6 * T0, 3 * tau), 0.04) : 3 * tau + Math.abs(t0));
  /** Hasta dónde llega el eje de frecuencias: cuatro lóbulos de la sinc a cada lado. */
  const F = $derived(4 / tau);
  const rayas = $derived.by(() => {
    if (!Number.isFinite(T0)) return [];
    const n = Math.floor(F * T0);
    return Array.from({ length: 2 * n + 1 }, (_, k) => {
      const m = k - n;
      const D = coeficientePulso(m, tau, t0, T0);
      return { f: m / T0, mod: Math.hypot(D.re, D.im) * T0, fase: Math.atan2(D.im, D.re) };
    });
  });

  $effect(() => {
    const ctx = arriba?.getContext('2d');
    if (!ctx) return;
    void [tau, t0, T0, ventana];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HA);
    ctx.fillStyle = '#3a3560';
    for (let k = 1; k < 8; k++) ctx.fillRect(Math.round((W * k) / 8), 0, 1, HA);
    const base = HA - 14;
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, base, W, 1);
    ctx.fillRect(W / 2, 0, 1, HA);
    const y = (v: number) => base - v * (HA - 30);
    ctx.strokeStyle = '#3ee0d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 0.25) {
      const t = (x / W - 0.5) * 2 * ventana;
      const v = y(valorTrenPulsos(t, tau, t0, T0));
      if (x === 0) ctx.moveTo(x, v);
      else ctx.lineTo(x, v);
    }
    ctx.stroke();
  });

  $effect(() => {
    const ctx = abajo?.getContext('2d');
    if (!ctx) return;
    void [tau, t0, T0, rayas, p.fase, F];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HB);
    const altoMod = p.fase ? 84 : HB - 18;
    const base = altoMod;
    const xDe = (f: number) => W / 2 + (f / F) * (W / 2 - 6);
    const yDe = (m: number) => base - (m / tau) * (altoMod - 10);
    ctx.fillStyle = '#3a3560';
    for (let k = -4; k <= 4; k++) ctx.fillRect(Math.round(xDe(k / tau)), 0, 1, HB);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, base, W, 1);
    ctx.fillRect(W / 2, 0, 1, HB);
    // La curva |X(f)| del pulso solo: punteada si hay rayas, entera si el pulso está solo.
    ctx.strokeStyle = Number.isFinite(T0) ? '#c8c4e8' : '#3ee0d0';
    ctx.globalAlpha = Number.isFinite(T0) ? 0.5 : 1;
    ctx.setLineDash(Number.isFinite(T0) ? [3, 3] : []);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 0.5) {
      const f = ((x - W / 2) / (W / 2 - 6)) * F;
      const X = transformadaPulso(f, tau, t0);
      const v = yDe(Math.hypot(X.re, X.im));
      if (x === 0) ctx.moveTo(x, v);
      else ctx.lineTo(x, v);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    // Las rayas T₀·Dₙ.
    for (const r of rayas) {
      const x = Math.round(xDe(r.f));
      const top = yDe(r.mod);
      ctx.fillStyle = '#3ee0d0';
      ctx.fillRect(x, top, 1, base - top);
      ctx.fillRect(x - 1, top - 1, 3, 2);
    }
    if (p.fase) {
      // La fase: −π abajo, +π arriba, en la franja de abajo.
      const y0 = 114;
      const yF = (a: number) => y0 - (a / Math.PI) * 18;
      ctx.fillStyle = '#3a3560';
      ctx.fillRect(0, yF(Math.PI), W, 1);
      ctx.fillRect(0, yF(-Math.PI), W, 1);
      ctx.fillStyle = '#8f8ab0';
      ctx.fillRect(0, y0, W, 1);
      ctx.fillStyle = '#ff5ca8';
      if (Number.isFinite(T0)) {
        for (const r of rayas) if (r.mod > 1e-6 * tau) ctx.fillRect(Math.round(xDe(r.f)) - 1, Math.round(yF(r.fase)) - 1, 3, 3);
      } else {
        for (let x = 0; x <= W; x += 1) {
          const f = ((x - W / 2) / (W / 2 - 6)) * F;
          const X = transformadaPulso(f, tau, t0);
          if (Math.hypot(X.re, X.im) > 1e-3 * tau) ctx.fillRect(x, Math.round(yF(Math.atan2(X.im, X.re))), 1, 1);
        }
      }
    }
  });

  // ── Sonido: el tren de pulsos, como un tono con sus armónicos ─────────
  let sonando = $state(false);
  const onda = $derived.by(() => {
    if (!Number.isFinite(T0)) return null;
    const f0 = 1 / T0;
    const M = Math.max(1, Math.min(200, Math.floor(20000 / f0)));
    const real = new Float32Array(M + 1);
    const imag = new Float32Array(M + 1);
    for (let n = 1; n <= M; n++) {
      const D = coeficientePulso(n, tau, t0, T0);
      real[n] = 2 * D.re;
      imag[n] = -2 * D.im;
    }
    return { f0, real, imag };
  });
  async function tocar() {
    await audioTaller.iniciar();
    if (audioTaller.fuente === 'mezclador') audioTaller.pararTono();
    else if (onda) audioTaller.tocarOnda(onda.f0, onda.real, onda.imag, 0.5);
    onaccion('dft.pulso.tocar');
  }
  $effect(() => {
    void onda;
    if (!sonando) return;
    if (onda) audioTaller.ajustarOnda(onda.f0, onda.real, onda.imag);
    else audioTaller.pararTono();
  });
  let raf = 0;
  onMount(() => {
    const leer = () => {
      sonando = audioTaller.fuente === 'mezclador';
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    audioTaller.pararTono();
  });

  // ── La pizarra ────────────────────────────────────────────────────────
  const tex = (x: number, d = 0) => numero(x, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const texHz = (f: number) => (f >= 1000 ? `${tex(f / 1000, 2)}\\text{ kHz}` : `${tex(f)}\\text{ Hz}`);
  const formula = $derived(
    [
      `X(f) = \\tau\\,\\operatorname{sinc}(f\\tau)\\,e^{-j2\\pi f t_0}`,
      `\\tau = ${tex(p.tau, 2)}\\text{ ms} \\Rightarrow \\text{ceros cada } \\tfrac{1}{\\tau} = ${texHz(1 / tau)}`,
      Number.isFinite(T0)
        ? `T_0 = ${tex(T0 * 1000, 2)}\\text{ ms} \\Rightarrow \\text{rayas cada } \\tfrac{1}{T_0} = ${texHz(1 / T0)}`
        : `T_0 \\to \\infty:\\ \\text{las rayas llenan la curva}`,
      Number.isFinite(T0) ? `D_n = \\tfrac{1}{T_0} X\\!\\left(\\tfrac{n}{T_0}\\right)` : `\\text{un pulso solo: espectro continuo}`,
    ].map((l) => katex.renderToString(l, { throwOnError: false })),
  );
  const marcasT = $derived([-ventana, -ventana / 2, 0, ventana / 2, ventana]);
  const marcasF = $derived([-4, -2, 0, 2, 4].map((k) => k / tau));
</script>

<div class="dft-arriba fosforo" data-ancla="dft.tiempo">
  <canvas bind:this={arriba} width={W} height={HA}></canvas>
  {#each marcasT as t, k (k)}
    <span class="dft-rotulo" style:left="{(k / 4) * 768 - (k === 4 ? 56 : k === 0 ? 0 : 24)}px" style:bottom="2px">{numero(t * 1000, Math.abs(t) < 0.01 ? 2 : 1)} ms</span>
  {/each}
  <span class="dft-rotulo" style:left="8px" style:top="4px">x(t): {Number.isFinite(T0) ? 'un tren de pulsos' : 'un pulso solo'}</span>
</div>
<div class="dft-barra"></div>
<div class="dft-abajo fosforo" data-ancla="dft.espectro">
  <canvas bind:this={abajo} width={W} height={HB}></canvas>
  {#each marcasF as f, k (k)}
    <span class="dft-rotulo" style:left="{384 + (f / F) * 372 - 20}px" style:top="{p.fase ? 170 : 248}px">{f === 0 ? '0' : hercios(Math.abs(f)).replace(/^/, f < 0 ? '−' : '')}</span>
  {/each}
  <span class="dft-rotulo" style:left="8px" style:top="4px">{Number.isFinite(T0) ? 'rayas T₀·|Dₙ| sobre |X(f)|' : '|X(f)|'}</span>
  {#if p.fase}<span class="dft-rotulo" style:left="8px" style:top="194px">fase</span>{/if}
</div>

<div class="dft-pizarra" data-ancla="formula">
  {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
</div>

<div class="dft-tablero">
  <div class="dft-par">
    <div data-ancla="dft.periodo">
      <Perilla valor={aPerillaRazon(p.razon)} paso={0.02} etiqueta="PERIODO" lectura={Number.isFinite(T0) ? ms(T0) : '∞'} oncambio={(v) => { p.razon = aRazon(v); onaccion('dft.periodo'); }} />
    </div>
    <div data-ancla="dft.ancho">
      <Perilla valor={aPerillaTau(p.tau)} paso={0.02} etiqueta="ANCHO" lectura="{numero(p.tau, 2)} ms" oncambio={(v) => { p.tau = aTau(v); onaccion('dft.ancho'); }} />
    </div>
  </div>
  <div class="dft-par">
    <div data-ancla="dft.posicion">
      <Perilla valor={(p.t0 + 3) / 6} paso={1 / 60} etiqueta="POSICIÓN" lectura="{numero(p.t0, 1)} ms" oncambio={(v) => { p.t0 = Math.round((v * 6 - 3) * 10) / 10; onaccion('dft.posicion'); }} />
    </div>
    <div class="dft-palanca">
      <button type="button" class="palanca" class:abajo={p.fase} aria-pressed={p.fase} data-ancla="dft.fase" onclick={() => { audioTaller.clic(true); p.fase = !p.fase; onaccion('dft.fase'); }} aria-label="Ver la fase"><span></span></button>
      <span class="etiqueta">FASE</span>
      <span class="lectura">{p.fase ? 'a la vista' : 'oculta'}</span>
    </div>
  </div>
  <button type="button" class="boton-laton dft-boton" data-ancla="dft.pulso.tocar" aria-pressed={sonando} disabled={!onda} onclick={tocar}>
    <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'CALLAR' : 'TOCAR EL TREN'}
  </button>
  {#if onda}
    <p class="dft-aviso">Suena a {hercios(onda.f0)}: una nota por cada pulso.</p>
  {:else}
    <p class="dft-aviso">Un pulso solo no se repite: no tiene nota.</p>
  {/if}
</div>
