<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { butterworth, respuesta } from '#lib/dsp/filtros.ts';
  import { alias, bucleTono, CORTE_RELATIVO, muestrearBucle, ORDEN_FILTROS } from '#lib/dsp/muestreo.ts';
  import { binsDft, hann } from '#lib/dsp/transformada.ts';
  import { audioTaller } from './audio';
  import { leerCancion, muestrasCancion, PARTITURAS } from './cancion';
  import { hercios } from './hercios';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import type { EstadoMuestreo } from './taller';
  import './mesa-ancha.css';

  // La sexta mesa (herramientas.md, «Módulo 5 — Muestreador»): arriba, la
  // señal, sus muestras y lo que se reconstruye; abajo, el espectro con sus
  // copias cada f_s, el pliegue sobre f_s/2 y los alias. Suena de verdad:
  // el bucle (tono, cuadrada o la canción) se muestrea a f_s, con o sin
  // antialiasing, y se reconstruye con escalones o con filtro.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoMuestreo } = $props();

  const fm = $derived(audioTaller.frecuenciaMuestreo);
  const A = 0.3;
  const sinCancion = $derived(estado.fuente !== 'cancion');

  /** Las componentes del tono o de la cuadrada (impares hasta 20 kHz). */
  const componentes = $derived.by(() => {
    if (estado.fuente === 'tono') return [{ f: estado.f, a: A }];
    if (estado.fuente === 'cuadrada')
      return Array.from({ length: Math.floor(20000 / estado.f) }, (_, k) => k + 1)
        .filter((n) => n % 2)
        .map((n) => ({ f: n * estado.f, a: ((A * 4) / (Math.PI * n)) * 0.8 }));
    return [];
  });
  const filtroAA = $derived(butterworth('pasa-bajas', ORDEN_FILTROS, CORTE_RELATIVO * estado.fs, fm));
  const gananciaAA = (f: number) => (estado.antialias ? Math.hypot(respuesta(filtroAA, f, fm).re, respuesta(filtroAA, f, fm).im) : 1);
  /** Después del antialiasing: con qué amplitud llega cada componente al muestreador. */
  const llegan = $derived(componentes.map((c) => ({ ...c, a: c.a * gananciaAA(c.f) })));

  // ── El sonido ─────────────────────────────────────────────────────────
  let sonando = $state(false);
  const cancion = leerCancion()?.notas.length ? leerCancion()! : { notas: PARTITURAS[0].notas };
  function original(): Float32Array {
    if (estado.fuente === 'cancion') return muestrasCancion(cancion.notas, fm);
    return bucleTono(Math.round(estado.f), fm, 1, estado.fuente);
  }
  let entradaActual: Float32Array | null = null;
  let salidaActual: Float32Array | null = null;
  function procesar() {
    entradaActual = original();
    salidaActual = estado.puente ? entradaActual : muestrearBucle(entradaActual, fm, estado.fs, { antialias: estado.antialias, reconstruccion: estado.reconstruccion });
    if (estado.fuente === 'cancion') espectrosCancion = welch(entradaActual, salidaActual);
  }
  async function tocar() {
    await audioTaller.iniciar();
    if (audioTaller.enBucle) audioTaller.pararVentana();
    else {
      procesar();
      audioTaller.tocarBucle(salidaActual!);
    }
    onaccion('muestreo.tocar');
  }
  let espera: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    void [estado.fuente, estado.fs, estado.f, estado.antialias, estado.reconstruccion, estado.puente];
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (estado.fuente === 'cancion' || audioTaller.enBucle) procesar();
      if (audioTaller.enBucle && salidaActual) audioTaller.tocarBucle(salidaActual, audioTaller.progresoVentana() ?? 0);
    }, 120);
  });

  // ── El espectro de la canción: promedio de muchas DFT (antes y después) ──
  let espectrosCancion = $state.raw<{ entra: Float64Array; sale: Float64Array } | null>(null);
  const NW = 4096;
  function welch(x: Float32Array, y: Float32Array) {
    const w = hann(NW);
    const entra = new Float64Array(NW / 2 + 1);
    const sale = new Float64Array(NW / 2 + 1);
    let cuantas = 0;
    for (let i = 0; i + NW <= x.length; i += NW) {
      const be = binsDft(x.subarray(i, i + NW), w);
      const bs = binsDft(y.subarray(i, i + NW), w);
      for (let k = 0; k < be.length; k++) {
        entra[k] += be[k] * be[k];
        sale[k] += bs[k] * bs[k];
      }
      cuantas++;
    }
    for (let k = 0; k < entra.length; k++) {
      entra[k] = Math.sqrt(entra[k] / cuantas);
      sale[k] = Math.sqrt(sale[k] / cuantas);
    }
    return { entra, sale };
  }

  // ── Pantallas ─────────────────────────────────────────────────────────
  const W = 384;
  const HA = 98;
  const HB = 140;
  let arriba: HTMLCanvasElement | undefined = $state();
  let abajo: HTMLCanvasElement | undefined = $state();

  const fMinima = $derived(Math.min(...llegan.map((c) => Math.min(c.f, alias(c.f, estado.fs)) || c.f), estado.fs / 2));
  /** La ventana de tiempo: unas cuatro vueltas de lo más lento que se vea, y al menos ocho muestras. */
  const ventana = $derived(Math.min(0.02, Math.max(8 / estado.fs, 4 / Math.max(20, fMinima))));
  const valor = (t: number) => llegan.reduce((s, c) => s + c.a * Math.sin(2 * Math.PI * c.f * t), 0);

  $effect(() => {
    const ctx = arriba?.getContext('2d');
    if (!ctx) return;
    void [llegan, estado.fs, estado.reconstruccion, ventana, estado.puente];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HA);
    if (!sinCancion) return;
    const yc = HA / 2 + 4;
    const tope = Math.max(0.35, A * 1.4);
    const y = (v: number) => yc - (v / tope) * (HA / 2 - 10);
    const tDe = (x: number) => (x / W) * ventana;
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, yc, W, 1);
    // La señal que llega al muestreador, en gris.
    ctx.strokeStyle = '#c8c4e8';
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 0.25) {
      if (x === 0) ctx.moveTo(x, y(valor(tDe(x))));
      else ctx.lineTo(x, y(valor(tDe(x))));
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (estado.puente) return;
    // Las muestras.
    const n1 = Math.ceil(ventana * estado.fs);
    const muestras = Array.from({ length: n1 + 1 }, (_, n) => ({ t: n / estado.fs, v: valor(n / estado.fs) }));
    // Lo que se reconstruye, en cian: escalones o la interpolación ideal (suma de sincs).
    ctx.strokeStyle = '#3ee0d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (estado.reconstruccion === 'escalones') {
      muestras.forEach((m, k) => {
        const x0 = (m.t / ventana) * W;
        const x1 = Math.min(W, ((m.t + 1 / estado.fs) / ventana) * W);
        if (k === 0) ctx.moveTo(x0, y(m.v));
        else ctx.lineTo(x0, y(m.v));
        ctx.lineTo(x1, y(m.v));
      });
    } else {
      const extra = 40;
      for (let x = 0; x <= W; x += 0.5) {
        const t = tDe(x);
        let s = 0;
        for (let n = -extra; n <= n1 + extra; n++) {
          const u = estado.fs * t - n;
          s += valor(n / estado.fs) * (Math.abs(u) < 1e-9 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u));
        }
        if (x === 0) ctx.moveTo(x, y(s));
        else ctx.lineTo(x, y(s));
      }
    }
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    for (const m of muestras) {
      const x = Math.round((m.t / ventana) * W);
      ctx.fillRect(x, Math.min(y(m.v), yc), 1, Math.abs(y(m.v) - yc));
      ctx.fillRect(x - 1, Math.round(y(m.v)) - 1, 3, 3);
    }
  });

  /** Hasta dónde llega el eje del espectro. */
  const eje = $derived(sinCancion ? Math.min(60000, Math.max(2.5 * estado.fs, estado.fuente === 'tono' ? 1.2 * estado.f : 0)) : Math.min(fm / 2, Math.max(4000, 1.6 * estado.fs)));
  const xDe = (f: number) => (f / eje) * W;
  type Raya = { f: number; a: number; tipo: 'original' | 'copia' | 'alias' };
  const rayas = $derived.by(() => {
    const r: Raya[] = [];
    if (!sinCancion) return r;
    for (const c of llegan) {
      if (c.a < 1e-4) continue;
      if (estado.puente) {
        r.push({ f: c.f, a: c.a, tipo: 'original' });
        continue;
      }
      const fa = alias(c.f, estado.fs);
      for (let k = 0; k * estado.fs - c.f <= eje; k++) {
        for (const f of [k * estado.fs + c.f, k * estado.fs - c.f]) {
          if (f < 0 || f > eje) continue;
          const tipo = f === c.f ? 'original' : f <= estado.fs / 2 && Math.abs(f - fa) < 1e-6 && c.f > estado.fs / 2 ? 'alias' : 'copia';
          r.push({ f, a: c.a, tipo });
        }
      }
    }
    return r;
  });
  const alias1 = $derived(estado.fuente === 'tono' && estado.f > estado.fs / 2 ? alias(estado.f, estado.fs) : null);

  $effect(() => {
    const ctx = abajo?.getContext('2d');
    if (!ctx) return;
    void [rayas, eje, estado.antialias, estado.reconstruccion, espectrosCancion, estado.puente];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HB);
    const base = HB - 16;
    // La banda base, de 0 a f_s/2: lo único que se puede oír después de reconstruir.
    if (!estado.puente) {
      ctx.fillStyle = 'rgb(62 224 208 / 0.08)';
      ctx.fillRect(0, 0, xDe(estado.fs / 2), base);
      ctx.fillStyle = '#3a3560';
      for (let k = 1; k * estado.fs <= eje; k++) ctx.fillRect(Math.round(xDe(k * estado.fs)), 0, 1, base);
      // El pliegue en f_s/2.
      ctx.fillStyle = '#ff5ca8';
      for (let yy = 0; yy < base; yy += 4) ctx.fillRect(Math.round(xDe(estado.fs / 2)) + ((yy / 4) % 2 ? 1 : -1), yy, 1, 3);
    }
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, base, W, 1);
    if (sinCancion) {
      const tope = A * 1.4;
      const yA = (a: number) => base - (a / tope) * (base - 10);
      for (const r of rayas) {
        const x = Math.round(xDe(r.f));
        const top = yA(r.a);
        ctx.fillStyle = r.tipo === 'original' ? '#e8e6f5' : r.tipo === 'alias' ? '#ff5ca8' : 'rgb(62 224 208 / 0.55)';
        ctx.fillRect(x - (r.tipo === 'copia' ? 0 : 1), top, r.tipo === 'copia' ? 1 : 3, base - top);
      }
    } else if (espectrosCancion) {
      const df = fm / NW;
      const yDb = (v: number) => {
        const db = 20 * Math.log10(Math.max(1e-7, v));
        return base - ((Math.max(-100, db) + 100) / 80) * (base - 8);
      };
      ctx.fillStyle = 'rgb(200 196 232 / 0.25)';
      for (let x = 0; x < W; x++) {
        const k = Math.min(espectrosCancion.entra.length - 1, Math.round(((x / W) * eje) / df));
        const yy = yDb(espectrosCancion.entra[k]);
        ctx.fillRect(x, yy, 1, base - yy);
      }
      ctx.strokeStyle = '#3ee0d0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < W; x++) {
        const k = Math.min(espectrosCancion.sale.length - 1, Math.round(((x / W) * eje) / df));
        if (x === 0) ctx.moveTo(x, yDb(espectrosCancion.sale[k]));
        else ctx.lineTo(x, yDb(espectrosCancion.sale[k]));
      }
      ctx.stroke();
    }
    if (estado.puente) return;
    // Los filtros: antialiasing (punteado) y reconstrucción (entero), en amarillo.
    const yH = (h: number) => 8 + (1 - Math.min(1, h)) * (base - 16);
    if (estado.antialias) {
      ctx.fillStyle = 'rgb(255 210 63 / 0.7)';
      for (let x = 0; x < W; x += 2) ctx.fillRect(x, Math.round(yH(gananciaAA((x / W) * eje))), 1, 1);
    }
    ctx.strokeStyle = 'rgb(255 210 63 / 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x++) {
      const f = (x / W) * eje;
      const u = f / estado.fs;
      const h =
        estado.reconstruccion === 'escalones'
          ? Math.abs(u < 1e-9 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u))
          : Math.hypot(respuesta(filtroAA, f, fm).re, respuesta(filtroAA, f, fm).im);
      if (x === 0) ctx.moveTo(x, yH(h));
      else ctx.lineTo(x, yH(h));
    }
    ctx.stroke();
  });

  const marcasEje = $derived.by(() => {
    if (estado.puente) return [0, eje / 2, eje].map((f) => ({ f, nombre: f ? hercios(f) : '0' }));
    const m = [{ f: 0, nombre: '0' }, { f: estado.fs / 2, nombre: `f_s/2 = ${hercios(estado.fs / 2)}` }];
    for (let k = 1; k * estado.fs <= eje; k++) m.push({ f: k * estado.fs, nombre: k === 1 ? `f_s = ${hercios(estado.fs)}` : `${k} f_s` });
    return m;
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
  const FS_MIN = 1000;
  const FS_MAX = 48000;
  const aPerillaFs = (f: number) => Math.log(f / FS_MIN) / Math.log(FS_MAX / FS_MIN);
  const aFs = (v: number) => Math.round((FS_MIN * Math.pow(FS_MAX / FS_MIN, v)) / 100) * 100;
  const F_MIN = 100;
  const F_MAX = 20000;
  const aPerillaF = (f: number) => Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN);
  const aF = (v: number) => Math.round((F_MIN * Math.pow(F_MAX / F_MIN, v)) / 10) * 10;
  function fijar<K extends 'fs' | 'f'>(campo: K, v: number) {
    estado[campo] = campo === 'fs' ? Math.min(FS_MAX, Math.max(FS_MIN, Math.round(v))) : Math.min(F_MAX, Math.max(F_MIN, Math.round(v)));
    onaccion(`muestreo.${campo}`);
  }
  const FUENTES: { id: EstadoMuestreo['fuente']; nombre: string }[] = [
    { id: 'tono', nombre: 'UN TONO' },
    { id: 'cuadrada', nombre: 'UNA CUADRADA' },
    { id: 'cancion', nombre: 'LA CANCIÓN' },
  ];
  function elegirFuente(f: EstadoMuestreo['fuente']) {
    if (f === estado.fuente) return;
    audioTaller.clic(true);
    estado.fuente = f;
    onaccion('muestreo.fuente');
  }

  const numero = (n: number, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (n: number, d = 0) => numero(n, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const texHz = (f: number) => (f >= 1000 ? `${tex(f / 1000, 2)}\\text{ kHz}` : `${tex(f)}\\text{ Hz}`);
  const plegados = $derived(componentes.filter((c) => c.f > estado.fs / 2).length);
  const formula = $derived.by(() => {
    const l = [`f_s = ${texHz(estado.fs)} \\Rightarrow \\tfrac{f_s}{2} = ${texHz(estado.fs / 2)}`];
    if (estado.fuente === 'tono') {
      const k = Math.round(estado.f / estado.fs);
      if (estado.f > estado.fs / 2) {
        l.push(`f = ${texHz(estado.f)} > \\tfrac{f_s}{2}\\text{: se pliega}`);
        l.push(`f_a = |f - k f_s| = |${tex(estado.f)} - ${k}\\cdot ${tex(estado.fs)}| = ${texHz(alias(estado.f, estado.fs))}`);
      } else {
        l.push(`f = ${texHz(estado.f)} < \\tfrac{f_s}{2}\\text{: pasa igual}`);
        l.push(`f_s > 2f\\text{: Nyquist se cumple}`);
      }
    } else if (estado.fuente === 'cuadrada') {
      l.push(`\\text{armónicos impares de } ${texHz(estado.f)} \\text{ hasta } 20\\text{ kHz}`);
      l.push(plegados ? `${plegados} \\text{ pasan de } \\tfrac{f_s}{2}\\text{: se pliegan}` : `\\text{ninguno pasa de } \\tfrac{f_s}{2}`);
    } else {
      l.push(`f_s > 2B\\text{: lo de más arriba de } \\tfrac{f_s}{2} \\text{ se dobla}`);
    }
    l.push(estado.antialias ? `\\text{antialiasing: corta en } ${tex(CORTE_RELATIVO, 2)}\\,f_s\\text{, antes}` : `\\text{sin antialiasing}`);
    return l.map((x) => katex.renderToString(x, { throwOnError: false }));
  });
</script>

<div class="mesa-ancha">
  <div class="dft-arriba fosforo" data-ancla="muestreo.tiempo">
    <canvas bind:this={arriba} width={W} height={HA}></canvas>
    {#if sinCancion}
      <span class="dft-rotulo" style:left="8px" style:top="4px">gris: lo que llega · amarillo: las muestras · cian: lo que se reconstruye</span>
      <span class="dft-rotulo" style:right="8px" style:bottom="2px">{numero(ventana * 1000, ventana < 0.002 ? 2 : 1)} ms</span>
    {:else}
      <span class="dft-rotulo" style:left="250px" style:top="84px">La canción tiene muchas frecuencias a la vez: mira abajo cuáles se doblan, y escúchalas.</span>
    {/if}
  </div>
  <div class="dft-barra"></div>
  <div class="dft-abajo fosforo" data-ancla="muestreo.espectro">
    <canvas bind:this={abajo} width={W} height={HB}></canvas>
    <span class="dft-rotulo" style:left="8px" style:top="4px">
      {#if !sinCancion}gris: el espectro original · cian: el muestreado
      {:else}blanco: el original · cian: sus copias cada f_s · rosa: el alias{/if}
      · amarillo: {estado.reconstruccion === 'escalones' ? 'los escalones' : 'el filtro de reconstrucción'}{estado.antialias ? ' y el antialiasing' : ''}
    </span>
    {#each marcasEje as m (m.f)}
      <span class="dft-rotulo" style:left="{Math.max(2, Math.min(700, xDe(m.f) * 2 - (m.f ? 20 : 0)))}px" style:bottom="2px">{m.nombre}</span>
    {/each}
    {#if alias1 !== null && !estado.puente}
      <span class="dft-rotulo alias" style:left="{xDe(alias1) * 2 + 6}px" style:top="40px">alias: {hercios(alias1)}</span>
    {/if}
  </div>

  <div class="dft-pizarra" data-ancla="formula">
    {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
  </div>

  <div class="dft-tablero">
    <div class="dft-fuentes" role="radiogroup" aria-label="Qué se muestrea" data-ancla="muestreo.fuente">
      {#each FUENTES as f (f.id)}
        <button type="button" role="radio" class="dft-fuente" aria-checked={estado.fuente === f.id} onclick={() => elegirFuente(f.id)}>{f.nombre}</button>
      {/each}
    </div>
    <div class="dft-par">
      <div data-ancla="muestreo.fs">
        <Perilla valor={aPerillaFs(estado.fs)} paso={0.005} etiqueta="MUESTREO" lectura={hercios(estado.fs)} oncambio={(v) => fijar('fs', aFs(v))} />
        <input class="dft-exacto" type="number" min={FS_MIN} max={FS_MAX} step="100" value={estado.fs} aria-label="Frecuencia de muestreo, exacta" onchange={(e) => fijar('fs', Number(e.currentTarget.value) || estado.fs)} />
      </div>
      <div data-ancla="muestreo.tono" style:opacity={sinCancion ? 1 : 0.35} style:pointer-events={sinCancion ? 'auto' : 'none'}>
        <Perilla valor={aPerillaF(estado.f)} paso={0.005} etiqueta="TONO" lectura={hercios(estado.f)} oncambio={(v) => fijar('f', aF(v))} />
        <input class="dft-exacto" type="number" min={F_MIN} max={F_MAX} step="10" value={estado.f} aria-label="Frecuencia del tono, exacta" onchange={(e) => fijar('f', Number(e.currentTarget.value) || estado.f)} />
      </div>
    </div>
    <div class="dft-par">
      <div class="dft-palanca">
        <button type="button" class="palanca" class:abajo={!estado.antialias} aria-pressed={estado.antialias} data-ancla="muestreo.antialias" onclick={() => { audioTaller.clic(true); estado.antialias = !estado.antialias; onaccion('muestreo.antialias'); }} aria-label="Filtro antialiasing"><span></span></button>
        <span class="etiqueta">ANTIALIAS</span>
        <span class="lectura">{estado.antialias ? 'puesto' : 'quitado'}</span>
      </div>
      <div class="dft-palanca">
        <button type="button" class="palanca" class:abajo={estado.reconstruccion === 'escalones'} aria-pressed={estado.reconstruccion === 'filtro'} data-ancla="muestreo.reconstruccion" onclick={() => { audioTaller.clic(true); estado.reconstruccion = estado.reconstruccion === 'filtro' ? 'escalones' : 'filtro'; onaccion('muestreo.reconstruccion'); }} aria-label="Reconstrucción"><span></span></button>
        <span class="etiqueta">RECONSTRUYE</span>
        <span class="lectura">{estado.reconstruccion === 'filtro' ? 'con filtro' : 'escalones'}</span>
      </div>
    </div>
    <div class="dft-par botones">
      <button type="button" class="boton-laton" data-ancla="muestreo.tocar" aria-pressed={sonando} onclick={tocar}>
        <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'PARAR' : 'TOCAR'}
      </button>
      <button type="button" class="boton-laton" data-ancla="muestreo.puente" aria-pressed={estado.puente} onclick={() => { audioTaller.clic(true); estado.puente = !estado.puente; onaccion('muestreo.puente'); }}>
        {estado.puente ? 'MUESTREAR' : 'SIN MUESTREAR'}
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
  .alias {
    color: #ff5ca8;
    font-weight: 700;
  }
  .botones .boton-laton {
    width: 98px;
    justify-content: center;
    padding: 8px 4px;
    font-size: 8px;
  }
</style>
