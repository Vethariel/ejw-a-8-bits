<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { cuantizar, cuantizarSenal, MU, sqnr, sqnrTeorica } from '#lib/dsp/cuantizacion.ts';
  import { espectroPromedio } from '#lib/dsp/transformada.ts';
  import { audioTaller } from './audio';
  import { leerCancion, muestrasCancion, PARTITURAS } from './cancion';
  import { hercios } from './hercios';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import type { EstadoCuantizador } from './taller';
  import './mesa-ancha.css';

  // La séptima mesa (herramientas.md, «Módulo 6 — Cuantizador»): arriba, la
  // señal y sus escalones, con el error aparte; abajo a la izquierda, la curva
  // del cuantizador (uniforme o con la ley μ); a la derecha, el espectro con su
  // piso de ruido. Se oye la señal cuantizada o solo el error.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoCuantizador } = $props();

  const fm = $derived(audioTaller.frecuenciaMuestreo);
  const nivel = $derived(Math.pow(10, estado.nivel / 20));
  const L = $derived(2 ** estado.bits);
  const delta = $derived(2 / L);
  /** Lo que sale por el parlante: la escala completa (m_p = 1) a este volumen. */
  const VOLUMEN = 0.3;

  // ── La señal, procesada entera ────────────────────────────────────────
  const cancion = leerCancion()?.notas.length ? leerCancion()! : { notas: PARTITURAS[0].notas };
  let datos = $state.raw<{ x: Float32Array; y: Float32Array; sqnr: number; entra: Float64Array; sale: Float64Array; inicio: number; largo: number } | null>(null);
  function procesar() {
    let x: Float32Array;
    if (estado.fuente === 'tono') {
      const n = Math.round(fm);
      x = new Float32Array(n);
      const f = Math.round(estado.f);
      for (let k = 0; k < n; k++) x[k] = nivel * (1 - 1e-6) * Math.sin((2 * Math.PI * f * k) / fm);
    } else {
      const c = muestrasCancion(cancion.notas, fm);
      let pico = 0;
      for (const v of c) pico = Math.max(pico, Math.abs(v));
      x = c.map((v) => (v / pico) * nivel * (1 - 1e-6));
    }
    const y = cuantizarSenal(x, estado.bits, estado.tipo);
    // El trozo que se ve arriba: tres vueltas del tono, o 15 ms alrededor del pico de la canción.
    let inicio = 0;
    let largo = Math.round((3 / estado.f) * fm);
    if (estado.fuente === 'cancion') {
      largo = Math.round(0.015 * fm);
      let mejor = 0;
      for (let k = 0; k < x.length; k++) if (Math.abs(x[k]) > mejor) [mejor, inicio] = [Math.abs(x[k]), k];
      inicio = Math.max(0, inicio - largo / 2);
    }
    datos = { x, y, sqnr: sqnr(x, y), entra: espectroPromedio(x), sale: espectroPromedio(y), inicio, largo };
  }
  function paraOir(): Float32Array {
    const d = datos!;
    if (estado.puente) return d.x.map((v) => v * VOLUMEN);
    if (estado.soloError) return d.y.map((v, k) => (v - d.x[k]) * VOLUMEN);
    return d.y.map((v) => v * VOLUMEN);
  }
  let espera: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    void [estado.fuente, estado.bits, estado.nivel, estado.tipo, estado.f, estado.soloError, estado.puente];
    clearTimeout(espera);
    espera = setTimeout(() => {
      procesar();
      if (audioTaller.enBucle) audioTaller.tocarBucle(paraOir(), audioTaller.progresoVentana() ?? 0);
    }, 80);
  });
  let sonando = $state(false);
  async function tocar() {
    await audioTaller.iniciar();
    if (audioTaller.enBucle) audioTaller.pararVentana();
    else {
      if (!datos) procesar();
      audioTaller.tocarBucle(paraOir());
    }
    onaccion('cuantizador.tocar');
  }

  // ── Pantallas ─────────────────────────────────────────────────────────
  const W = 384;
  const HA = 98;
  const PW = 186;
  const PH = 140;
  let arriba: HTMLCanvasElement | undefined = $state();
  let curva: HTMLCanvasElement | undefined = $state();
  let espectro: HTMLCanvasElement | undefined = $state();
  let ganancia = $state(1);

  $effect(() => {
    const ctx = arriba?.getContext('2d');
    if (!ctx || !datos) return;
    const { x, y, inicio, largo } = datos;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HA);
    // Arriba, de −m_p a m_p; abajo, el error, agrandado.
    const yc = 36;
    const alto = 32;
    const ys = (v: number) => yc - v * alto;
    ctx.fillStyle = '#3a3560';
    ctx.fillRect(0, ys(1), W, 1);
    ctx.fillRect(0, ys(-1), W, 1);
    if (L <= 32 && !estado.puente)
      for (let k = 0; k < L; k++) {
        const v = cuantizar(-1 + (k + 0.5) * delta, estado.bits, estado.tipo);
        ctx.fillStyle = 'rgb(255 210 63 / 0.18)';
        ctx.fillRect(0, Math.round(ys(v)), W, 1);
      }
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, yc, W, 1);
    const xDe = (k: number) => ((k - inicio) / largo) * W;
    const traza = (v: (k: number) => number, color: string, ancho: number, escalon: boolean, yDe: (u: number) => number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = ancho;
      ctx.beginPath();
      const paso = Math.max(1, Math.floor(largo / (W * 2)));
      for (let k = inicio; k <= inicio + largo; k += paso) {
        const px = xDe(k);
        const py = yDe(v(k));
        if (k === inicio) ctx.moveTo(px, py);
        else if (escalon) {
          ctx.lineTo(px, yDe(v(k - paso)));
          ctx.lineTo(px, py);
        } else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    ctx.globalAlpha = 0.55;
    traza((k) => x[k], '#c8c4e8', 2, false, ys);
    ctx.globalAlpha = 1;
    if (!estado.puente) traza((k) => y[k], '#3ee0d0', 1.5, true, ys);
    // El error, abajo, con su propia escala.
    const ye = 84;
    let maxE = 1e-9;
    for (let k = inicio; k <= inicio + largo; k++) maxE = Math.max(maxE, Math.abs(y[k] - x[k]));
    ganancia = Math.max(1, Math.round(0.9 / maxE));
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, ye, W, 1);
    if (!estado.puente) traza((k) => (y[k] - x[k]) * ganancia, '#ff5ca8', 1, true, (u) => ye - u * 11);
  });

  $effect(() => {
    const ctx = curva?.getContext('2d');
    if (!ctx) return;
    void [estado.bits, estado.tipo, nivel];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    const m = 12;
    const xDe = (v: number) => PW / 2 + v * (PW / 2 - m);
    const yDe = (v: number) => PH / 2 + 6 - v * (PH / 2 - m - 6);
    // Donde vive la señal: de −nivel a +nivel.
    ctx.fillStyle = 'rgb(255 210 63 / 0.12)';
    ctx.fillRect(xDe(-nivel), 14, xDe(nivel) - xDe(-nivel), PH - 14);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, Math.round(yDe(0)), PW, 1);
    ctx.fillRect(Math.round(xDe(0)), 14, 1, PH - 14);
    ctx.strokeStyle = '#c8c4e8';
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(xDe(-1), yDe(-1));
    ctx.lineTo(xDe(1), yDe(1));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3ee0d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let px = 0; px <= PW - 2 * m; px += 0.25) {
      const v = -1 + (px / (PW - 2 * m)) * 2;
      const q = cuantizar(v, estado.bits, estado.tipo);
      if (px === 0) ctx.moveTo(xDe(v), yDe(q));
      else ctx.lineTo(xDe(v), yDe(q));
    }
    ctx.stroke();
  });

  const F_EJE = 20000;
  /** El piso: la potencia promedio por bin de lo que sale, sin contar el tono (ni sus vecinos). */
  const piso = $derived.by(() => {
    if (!datos) return null;
    const df = fm / 4096;
    const kTono = estado.fuente === 'tono' ? Math.round(estado.f / df) : -100;
    let s = 0;
    let n = 0;
    for (let k = 1; k < Math.floor(F_EJE / df); k++) {
      if (Math.abs(k - kTono) <= 4) continue;
      s += datos.sale[k] ** 2;
      n++;
    }
    return 10 * Math.log10(Math.max(1e-18, s / n));
  });
  const DB_ARRIBA = 0;
  const DB_ABAJO = -140;
  const yDb = (db: number) => 16 + ((DB_ARRIBA - Math.max(DB_ABAJO, Math.min(DB_ARRIBA, db))) / (DB_ARRIBA - DB_ABAJO)) * (PH - 30);
  $effect(() => {
    const ctx = espectro?.getContext('2d');
    if (!ctx || !datos) return;
    void [piso, estado.puente];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    const df = fm / 4096;
    const linea = (d: Float64Array, color: string, alfa: number) => {
      ctx.strokeStyle = color;
      ctx.globalAlpha = alfa;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < PW; x++) {
        // La potencia promedio de los bins que caen en este píxel (la raya del tono sigue sobresaliendo).
        const k0 = Math.floor(((x / PW) * F_EJE) / df);
        const k1 = Math.max(k0 + 1, Math.floor((((x + 1) / PW) * F_EJE) / df));
        let p = 0;
        for (let k = k0; k < k1 && k < d.length; k++) p += d[k] * d[k];
        const y = yDb(10 * Math.log10(Math.max(1e-18, p / (k1 - k0))));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    linea(datos.entra, '#c8c4e8', 0.45);
    if (!estado.puente) linea(datos.sale, '#3ee0d0', 1);
    if (piso !== null && !estado.puente) {
      ctx.fillStyle = '#ff5ca8';
      for (let x = 0; x < PW; x += 4) ctx.fillRect(x, Math.round(yDb(piso)), 2, 1);
    }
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
    const l = [`L = 2^{${estado.bits}} = ${tex(L)},\\ \\ \\Delta v = \\tfrac{2m_p}{L} = ${tex(delta, delta < 0.001 ? 6 : 4)}`];
    l.push(datos ? `\\text{SQNR medida} = ${tex(datos.sqnr, 1)}\\text{ dB}` : `\\text{SQNR medida} = \\ldots`);
    if (estado.tipo === 'ley-mu') l.push(`\\text{ley } \\mu = ${MU}\\text{: escalones finos cerca de } 0`);
    else if (estado.fuente === 'tono') l.push(`\\text{teoría: } 6{,}02n + 1{,}76 ${estado.nivel < 0 ? `- ${tex(-estado.nivel)}` : ''} = ${tex(sqnrTeorica(estado.bits) + estado.nivel, 1)}\\text{ dB}`);
    else l.push(`\\tfrac{S_o}{N_o} = 3L^2 \\tfrac{\\langle m^2 \\rangle}{m_p^2}`);
    l.push(`\\text{con un bit menos: unos } 6\\text{ dB menos}`);
    return l.map((x) => katex.renderToString(x, { throwOnError: false }));
  });
  function elegirFuente(f: EstadoCuantizador['fuente']) {
    if (f === estado.fuente) return;
    audioTaller.clic(true);
    estado.fuente = f;
    onaccion('cuantizador.fuente');
  }
  const aPerillaF = (f: number) => Math.log(f / 100) / Math.log(50);
  const aF = (v: number) => Math.round((100 * Math.pow(50, v)) / 10) * 10;
  const MARCAS_DB = [0, -40, -80, -120];
</script>

<div class="mesa-ancha">
  <div class="dft-arriba fosforo" data-ancla="cuantizador.tiempo">
    <canvas bind:this={arriba} width={W} height={HA}></canvas>
    <span class="dft-rotulo" style:left="8px" style:top="4px">gris: la señal · cian: cuantizada{L <= 32 ? ' · amarillo: los niveles' : ''}</span>
    <span class="dft-rotulo" style:left="8px" style:top="136px">rosa: el error{ganancia > 1 ? `, agrandado ×${numero(ganancia)}` : ''}</span>
    <span class="dft-rotulo" style:right="8px" style:top="4px">{estado.fuente === 'tono' ? 'tres vueltas del tono' : '15 ms de la canción'}</span>
  </div>
  <div class="dft-barra"></div>
  <div class="panel izq fosforo" data-ancla="cuantizador.curva">
    <canvas bind:this={curva} width={PW} height={PH}></canvas>
    <span class="dft-rotulo" style:left="8px" style:top="4px">la curva del cuantizador: entra → sale</span>
    <span class="dft-rotulo" style:left="8px" style:bottom="4px">amarillo: donde vive tu señal</span>
  </div>
  <div class="separador"></div>
  <div class="panel der fosforo" data-ancla="cuantizador.espectro">
    <canvas bind:this={espectro} width={PW} height={PH}></canvas>
    <span class="dft-rotulo" style:left="8px" style:top="4px">espectro: gris entra · cian sale</span>
    {#each MARCAS_DB as d (d)}
      <span class="dft-rotulo" style:right="6px" style:top="{yDb(d) * 2 - 8}px">{d} dB</span>
    {/each}
    {#if piso !== null && !estado.puente}
      <span class="dft-rotulo piso" style:left="8px" style:top="{yDb(piso) * 2 - 18}px">piso de ruido ≈ {numero(piso)} dB</span>
    {/if}
    <span class="dft-rotulo" style:left="8px" style:bottom="4px">0 a 20 kHz</span>
  </div>

  <div class="dft-pizarra" data-ancla="formula">
    {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
  </div>

  <div class="dft-tablero">
    <div class="fuentes" role="radiogroup" aria-label="Qué se cuantiza" data-ancla="cuantizador.fuente">
      <button type="button" role="radio" class="dft-fuente" aria-checked={estado.fuente === 'tono'} onclick={() => elegirFuente('tono')}>UN TONO</button>
      <button type="button" role="radio" class="dft-fuente" aria-checked={estado.fuente === 'cancion'} onclick={() => elegirFuente('cancion')}>LA CANCIÓN</button>
    </div>
    <div class="dft-par">
      <div data-ancla="cuantizador.bits">
        <Perilla valor={(estado.bits - 1) / 15} paso={1 / 15} etiqueta="BITS" lectura="n = {estado.bits}" oncambio={(v) => { estado.bits = 1 + Math.round(v * 15); onaccion('cuantizador.bits'); }} />
      </div>
      <div data-ancla="cuantizador.nivel">
        <Perilla valor={(estado.nivel + 40) / 40} paso={1 / 40} etiqueta="NIVEL" lectura="{estado.nivel} dB" oncambio={(v) => { estado.nivel = Math.round(v * 40 - 40); onaccion('cuantizador.nivel'); }} />
      </div>
    </div>
    <div class="dft-par">
      <div data-ancla="cuantizador.tono" style:opacity={estado.fuente === 'tono' ? 1 : 0.35} style:pointer-events={estado.fuente === 'tono' ? 'auto' : 'none'}>
        <Perilla valor={aPerillaF(estado.f)} paso={0.01} etiqueta="TONO" lectura={hercios(estado.f)} oncambio={(v) => { estado.f = aF(v); onaccion('cuantizador.tono'); }} />
      </div>
      <div class="dft-palanca">
        <button type="button" class="palanca" class:abajo={estado.tipo === 'ley-mu'} aria-pressed={estado.tipo === 'ley-mu'} data-ancla="cuantizador.tipo" onclick={() => { audioTaller.clic(true); estado.tipo = estado.tipo === 'uniforme' ? 'ley-mu' : 'uniforme'; onaccion('cuantizador.tipo'); }} aria-label="Tipo de cuantizador"><span></span></button>
        <span class="etiqueta">ESCALONES</span>
        <span class="lectura">{estado.tipo === 'uniforme' ? 'parejos' : 'ley μ'}</span>
      </div>
    </div>
    <div class="dft-par">
      <div class="dft-palanca">
        <button type="button" class="palanca" class:abajo={estado.soloError} aria-pressed={estado.soloError} data-ancla="cuantizador.error" onclick={() => { audioTaller.clic(true); estado.soloError = !estado.soloError; onaccion('cuantizador.error'); }} aria-label="Escuchar solo el error"><span></span></button>
        <span class="etiqueta">SE OYE</span>
        <span class="lectura">{estado.soloError ? 'solo el error' : 'la señal'}</span>
      </div>
      <div class="botones">
        <button type="button" class="boton-laton" data-ancla="cuantizador.tocar" aria-pressed={sonando} onclick={tocar}>
          <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'PARAR' : 'TOCAR'}
        </button>
        <button type="button" class="boton-laton" data-ancla="cuantizador.puente" aria-pressed={estado.puente} onclick={() => { audioTaller.clic(true); estado.puente = !estado.puente; onaccion('cuantizador.puente'); }}>
          {estado.puente ? 'CUANTIZAR' : 'SIN CUANTIZAR'}
        </button>
      </div>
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
  .fuentes {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    width: 208px;
  }
  .piso {
    color: #ff5ca8;
    font-weight: 700;
  }
  .botones {
    display: grid;
    gap: 10px;
    align-content: center;
  }
  .botones .boton-laton {
    width: 112px;
    justify-content: center;
    padding: 8px 4px;
    font-size: 8px;
  }
</style>
