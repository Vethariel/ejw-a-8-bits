<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { bitsDePartitura, codificar, depEstimada, depTeorica, formaDeOnda, rachasSinTransicion, rayasOnOff, violaciones, type Codigo } from '#lib/dsp/lineal.ts';
  import { audioTaller } from './audio';
  import { leerCancion, PARTITURAS } from './cancion';
  import { hercios } from './hercios';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import type { EstadoLineal } from './taller';
  import './mesa-ancha.css';

  // La novena mesa (herramientas.md, «Módulo 8 — Codificador de línea y
  // cinta»): arriba, los bits y su forma de onda en el código elegido, con las
  // rachas sin transiciones y las violaciones bipolares; abajo a la izquierda,
  // la DEP estimada contra la de Lathi; a la derecha, los cuatro códigos con
  // los mismos bits. «Oír la cinta» toca la partitura codificada.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoLineal } = $props();

  const fm = $derived(audioTaller.frecuenciaMuestreo);
  const VISTA = 32;
  const BIT_ERROR = 10;
  const cancion = leerCancion()?.notas.length ? leerCancion()! : { notas: PARTITURAS[0].notas };
  const PARTITURA = bitsDePartitura(cancion.notas);
  const AZAR = (() => {
    let s = 2024;
    return Uint8Array.from({ length: 2048 }, () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) >> 16) & 1);
  })();

  const bits = $derived<ArrayLike<number>>(estado.secuencia === 'partitura' ? PARTITURA : estado.secuencia === 'azar' ? AZAR : estado.mano);
  const rz = $derived(estado.codigo !== 'manchester' && estado.rz);
  const desde = $derived(Math.min(estado.desde, Math.max(0, bits.length - VISTA)));

  /** Los medios bits que viajan, con el error del canal si lo hay. */
  function transmitir(codigo: Codigo): Int8Array {
    const m = codificar(bits, codigo, codigo !== 'manchester' && estado.rz);
    const k = desde + BIT_ERROR;
    if (!estado.error || k >= bits.length) return m;
    const [a, b] = [m[2 * k], m[2 * k + 1]];
    if (codigo === 'polar' || codigo === 'manchester') [m[2 * k], m[2 * k + 1]] = [-a, -b];
    else if (codigo === 'on-off') [m[2 * k], m[2 * k + 1]] = a ? [0, 0] : [1, rz ? 0 : 1];
    else if (a) [m[2 * k], m[2 * k + 1]] = [-a, -b];
    else {
      // Un cero que llega como marca: con el signo de la marca anterior, para que se note.
      let ultima = -1;
      for (let j = k - 1; j >= 0; j--)
        if (m[2 * j]) {
          ultima = m[2 * j];
          break;
        }
      [m[2 * k], m[2 * k + 1]] = [ultima, rz ? 0 : ultima];
    }
    return m;
  }
  const medios = $derived(transmitir(estado.codigo));
  const rachas = $derived(rachasSinTransicion(medios));
  const malas = $derived(estado.codigo === 'bipolar' ? violaciones(medios) : []);

  // ── La DEP ────────────────────────────────────────────────────────────
  const MPB = 16;
  const NDEP = 1024;
  const U_MAX = 4;
  const dep = $derived.by(() => {
    // Sin el error: la DEP es del código, no de un bit roto. Una secuencia corta se repite.
    const m = codificar(bits, estado.codigo, rz);
    let x = formaDeOnda(m, MPB);
    while (x.length < NDEP * 8) {
      const y = new Float32Array(x.length * 2);
      y.set(x);
      y.set(x, x.length);
      x = y;
    }
    return depEstimada(x, MPB, NDEP);
  });

  // ── Pantallas ─────────────────────────────────────────────────────────
  const W = 384;
  const HA = 98;
  const PW = 186;
  const PH = 140;
  let arriba: HTMLCanvasElement | undefined = $state();
  let densidad: HTMLCanvasElement | undefined = $state();
  let todos: HTMLCanvasElement | undefined = $state();

  function onda(ctx: CanvasRenderingContext2D, m: Int8Array, desdeBit: number, cuantos: number, x0: number, ancho: number, yc: number, alto: number, color: string) {
    const xDe = (h: number) => x0 + ((h - 2 * desdeBit) / (2 * cuantos)) * ancho;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let h = 2 * desdeBit; h < 2 * (desdeBit + cuantos) && h < m.length; h++) {
      const y = yc - m[h] * alto;
      if (h === 2 * desdeBit) ctx.moveTo(xDe(h), y);
      else ctx.lineTo(xDe(h), y);
      ctx.lineTo(xDe(h + 1), y);
    }
    ctx.stroke();
  }

  $effect(() => {
    const ctx = arriba?.getContext('2d');
    if (!ctx) return;
    void [medios, rachas, malas, desde];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, HA);
    const anchoBit = W / VISTA;
    // Las rachas sin transiciones, en ámbar; las violaciones, en rosa.
    for (const r of rachas) {
      const a = Math.max(r.desde, desde);
      const b = Math.min(r.hasta, desde + VISTA);
      if (b <= a) continue;
      ctx.fillStyle = 'rgb(255 210 63 / 0.16)';
      ctx.fillRect((a - desde) * anchoBit, 18, (b - a) * anchoBit, HA - 18);
    }
    for (const v of malas) {
      if (v < desde || v >= desde + VISTA) continue;
      ctx.fillStyle = 'rgb(255 92 168 / 0.3)';
      ctx.fillRect((v - desde) * anchoBit, 18, anchoBit, HA - 18);
    }
    ctx.fillStyle = '#3a3560';
    for (let k = 0; k <= VISTA; k++) ctx.fillRect(Math.round(k * anchoBit), 18, 1, HA - 18);
    const yc = 58;
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, yc, W, 1);
    onda(ctx, medios, desde, VISTA, 0, W, yc, 28, '#3ee0d0');
    if (estado.error && desde + BIT_ERROR < bits.length) {
      ctx.strokeStyle = '#ff5ca8';
      ctx.lineWidth = 1;
      ctx.strokeRect(BIT_ERROR * anchoBit + 0.5, 19.5, anchoBit - 1, HA - 21);
    }
  });

  const uDeX = (x: number) => (x / PW) * U_MAX;
  const xDeU = (u: number) => (u / U_MAX) * PW;
  const S_MAX = 1.1;
  $effect(() => {
    const ctx = densidad?.getContext('2d');
    if (!ctx) return;
    void [dep, estado.codigo, rz];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    const base = PH - 14;
    const y = (s: number) => base - (Math.min(S_MAX, s) / S_MAX) * (base - 18);
    ctx.fillStyle = '#3a3560';
    for (let u = 1; u <= U_MAX; u++) ctx.fillRect(Math.round(xDeU(u)), 18, 1, base - 18);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, base, PW, 1);
    // La estimada, en cian.
    ctx.strokeStyle = '#3ee0d0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= PW; x++) {
      const k = Math.min(dep.length - 1, Math.round((uDeX(x) * NDEP) / MPB));
      if (x === 0) ctx.moveTo(x, y(dep[k]));
      else ctx.lineTo(x, y(dep[k]));
    }
    ctx.stroke();
    // La teórica de Lathi, en amarillo punteado.
    ctx.fillStyle = '#ffd23f';
    for (let x = 0; x <= PW; x += 1.5) ctx.fillRect(Math.round(x), Math.round(y(depTeorica(estado.codigo, rz, uDeX(x)))), 1, 1);
    if (estado.codigo === 'on-off')
      for (const r of rayasOnOff(rz, U_MAX)) {
        const x = Math.round(xDeU(r.u));
        ctx.fillRect(x, y(1), 1, base - y(1));
        ctx.fillRect(x - 2, y(1), 5, 1);
      }
  });

  const NOMBRES: Record<Codigo, string> = { 'on-off': 'ON-OFF', polar: 'POLAR', bipolar: 'BIPOLAR', manchester: 'MANCHESTER' };
  const CODIGOS: Codigo[] = ['on-off', 'polar', 'bipolar', 'manchester'];
  $effect(() => {
    const ctx = todos?.getContext('2d');
    if (!ctx) return;
    void [bits, desde, estado.rz, estado.codigo, estado.error];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    CODIGOS.forEach((c, k) => {
      const yc = 30 + k * 30;
      if (c === estado.codigo) {
        ctx.fillStyle = 'rgb(62 224 208 / 0.1)';
        ctx.fillRect(0, yc - 14, PW, 28);
      }
      ctx.fillStyle = '#3a3560';
      ctx.fillRect(48, yc, PW - 52, 1);
      onda(ctx, transmitir(c), desde, 16, 48, PW - 52, yc, 9, c === estado.codigo ? '#3ee0d0' : '#c8c4e8');
    });
  });

  // ── El sonido: la cinta ───────────────────────────────────────────────
  let sonando = $state(false);
  const VOLUMEN = 0.25;
  function paraOir(): Float32Array {
    let x = formaDeOnda(medios, fm / estado.tasa, VOLUMEN);
    // Una secuencia muy corta se repite hasta durar al menos un segundo.
    while (x.length < fm) {
      const y = new Float32Array(x.length * 2);
      y.set(x);
      y.set(x, x.length);
      x = y;
    }
    return x;
  }
  async function tocar() {
    await audioTaller.iniciar();
    if (audioTaller.enBucle) audioTaller.pararVentana();
    else audioTaller.tocarBucle(paraOir());
    onaccion('lineal.tocar');
  }
  let espera: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    void [medios, estado.tasa];
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (audioTaller.enBucle) audioTaller.tocarBucle(paraOir(), audioTaller.progresoVentana() ?? 0);
    }, 100);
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
  function elegirCodigo(c: Codigo) {
    audioTaller.clic(true);
    estado.codigo = c;
    onaccion('lineal.codigo');
  }
  function elegirSecuencia(s: EstadoLineal['secuencia']) {
    audioTaller.clic(true);
    estado.secuencia = s;
    estado.desde = 0;
    onaccion('lineal.secuencia');
  }
  function alternarBit(k: number) {
    if (estado.secuencia !== 'mano') return;
    audioTaller.clic(true);
    estado.mano[k] = estado.mano[k] ? 0 : 1;
    onaccion('lineal.bit');
  }
  function pasar(d: number) {
    audioTaller.clic(true);
    estado.desde = Math.max(0, Math.min(bits.length - VISTA, desde + d * VISTA));
  }
  const numero = (n: number, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (n: number, d = 0) => numero(n, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const texHz = (f: number) => (f >= 1000 ? `${tex(f / 1000, 2)}\\text{ kHz}` : `${tex(f)}\\text{ Hz}`);
  const formula = $derived.by(() => {
    const S: Record<Codigo, string> = {
      polar: rz ? `S(f) = \\tfrac{T_b}{4}\\operatorname{sinc}^2(fT_b/2)` : `S(f) = T_b \\operatorname{sinc}^2(fT_b)`,
      'on-off': `S(f) = \\tfrac{T_b}{4}\\operatorname{sinc}^2(${rz ? 'fT_b/2' : 'fT_b'})${rz ? '/4' : ''} + \\text{rayas}`,
      bipolar: `S(f) = ${rz ? '\\tfrac{T_b}{4}\\operatorname{sinc}^2(fT_b/2)' : 'T_b \\operatorname{sinc}^2(fT_b)'}\\sin^2(\\pi f T_b)`,
      manchester: `S(f) = T_b \\operatorname{sinc}^2(fT_b/2)\\sin^2(\\pi f T_b/2)`,
    };
    const nulo = estado.codigo === 'manchester' || rz ? 2 : 1;
    const l = [S[estado.codigo]];
    l.push(`\\tfrac{1}{T_b} = ${texHz(estado.tasa)};\\ \\text{primer nulo en } ${nulo === 1 ? '' : '2'}\\tfrac{1}{T_b} = ${texHz(nulo * estado.tasa)}`);
    l.push(estado.codigo === 'manchester' || estado.codigo === 'bipolar' ? `\\text{sin componente DC: nulo en } f = 0` : estado.codigo === 'on-off' ? `\\text{con DC: una raya en } f = 0` : `\\text{con DC: no hay nulo en } f = 0`);
    l.push(
      estado.secuencia === 'partitura'
        ? `\\text{la partitura: ${cancion.notas.length} notas} \\times 12 = ${bits.length}\\text{ bits}`
        : estado.secuencia === 'mano'
          ? `\\text{a mano: } ${VISTA}\\text{ bits que se repiten}`
          : `\\text{al azar: } ${bits.length}\\text{ bits}`,
    );
    return l.map((x) => katex.renderToString(x, { throwOnError: false }));
  });
  const aPerillaTasa = (t: number) => Math.log(t / 100) / Math.log(48);
  const aTasa = (v: number) => Math.round((100 * Math.pow(48, v)) / 50) * 50;
  const vistaBits = $derived(Array.from({ length: VISTA }, (_, k) => bits[desde + k] ?? null));
  const estado$ = $derived(
    estado.error
      ? estado.codigo === 'bipolar'
        ? malas.length
          ? 'el bipolar lo delata: violación'
          : 'el error no rompió la alternancia'
        : 'el error pasa sin que nada lo note'
      : '',
  );
</script>

<div class="mesa-ancha">
  <div class="dft-arriba fosforo" data-ancla="lineal.onda">
    <canvas bind:this={arriba} width={W} height={HA}></canvas>
    <div class="bits" role="group" aria-label="Los bits">
      {#each vistaBits as b, k (k)}
        <button type="button" class="bit" class:mano={estado.secuencia === 'mano'} class:roto={estado.error && k === BIT_ERROR} disabled={b === null || estado.secuencia !== 'mano'} onclick={() => alternarBit(desde + k)}>{b ?? ''}</button>
      {/each}
    </div>
    <span class="dft-rotulo" style:left="8px" style:bottom="4px">ámbar: sin transiciones (se pierde el reloj){estado.codigo === 'bipolar' ? ' · rosa: violación' : ''}</span>
    <span class="dft-rotulo" style:right="70px" style:bottom="4px">bits {desde + 1}–{Math.min(bits.length, desde + VISTA)} de {bits.length}</span>
    {#if bits.length > VISTA}
      <span class="paginas">
        <button type="button" onclick={() => pasar(-1)} disabled={desde === 0} aria-label="Bits anteriores">◀</button>
        <button type="button" onclick={() => pasar(1)} disabled={desde + VISTA >= bits.length} aria-label="Bits siguientes">▶</button>
      </span>
    {/if}
  </div>
  <div class="dft-barra"></div>
  <div class="panel izq fosforo" data-ancla="lineal.dep">
    <canvas bind:this={densidad} width={PW} height={PH}></canvas>
    <span class="dft-rotulo" style:left="8px" style:top="4px">DEP: cian estimada · amarillo la de Lathi</span>
    {#each [1, 2, 3, 4] as u (u)}
      <span class="dft-rotulo" style:left="{xDeU(u) * 2 - 30}px" style:bottom="2px">{u}/T_b</span>
    {/each}
    <span class="dft-rotulo" style:left="6px" style:bottom="2px">0</span>
  </div>
  <div class="separador"></div>
  <div class="panel der fosforo" data-ancla="lineal.todos">
    <canvas bind:this={todos} width={PW} height={PH}></canvas>
    <span class="dft-rotulo" style:left="8px" style:top="4px">los mismos 16 bits en cada código</span>
    {#each CODIGOS as c, k (c)}
      <span class="dft-rotulo nombre" class:activo={c === estado.codigo} style:left="6px" style:top="{(30 + k * 30) * 2 - 8}px">{NOMBRES[c].toLowerCase()}</span>
    {/each}
  </div>

  <div class="dft-pizarra" data-ancla="formula">
    {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
  </div>

  <div class="dft-tablero">
    <div class="rejilla" role="radiogroup" aria-label="Código" data-ancla="lineal.codigo">
      {#each CODIGOS as c (c)}
        <button type="button" role="radio" class="dft-fuente" aria-checked={estado.codigo === c} onclick={() => elegirCodigo(c)}>{NOMBRES[c]}</button>
      {/each}
    </div>
    <div class="dft-par">
      <div data-ancla="lineal.tasa">
        <Perilla valor={aPerillaTasa(estado.tasa)} paso={0.01} etiqueta="TASA" lectura="{numero(estado.tasa)} bit/s" oncambio={(v) => { estado.tasa = aTasa(v); onaccion('lineal.tasa'); }} />
      </div>
      <div class="dft-palanca" style:opacity={estado.codigo === 'manchester' ? 0.35 : 1} style:pointer-events={estado.codigo === 'manchester' ? 'none' : 'auto'}>
        <button type="button" class="palanca" class:abajo={estado.rz} aria-pressed={estado.rz} data-ancla="lineal.rz" onclick={() => { audioTaller.clic(true); estado.rz = !estado.rz; onaccion('lineal.rz'); }} aria-label="NRZ o RZ"><span></span></button>
        <span class="etiqueta">PULSO</span>
        <span class="lectura">{estado.rz ? 'RZ' : 'NRZ'}</span>
      </div>
    </div>
    <div class="secuencias" role="radiogroup" aria-label="Secuencia" data-ancla="lineal.secuencia">
      <button type="button" role="radio" class="dft-fuente" aria-checked={estado.secuencia === 'partitura'} onclick={() => elegirSecuencia('partitura')}>PARTITURA</button>
      <button type="button" role="radio" class="dft-fuente" aria-checked={estado.secuencia === 'mano'} onclick={() => elegirSecuencia('mano')}>A MANO</button>
      <button type="button" role="radio" class="dft-fuente" aria-checked={estado.secuencia === 'azar'} onclick={() => elegirSecuencia('azar')}>AL AZAR</button>
    </div>
    <div class="dft-par">
      <div class="dft-palanca">
        <button type="button" class="palanca" class:abajo={estado.error} aria-pressed={estado.error} data-ancla="lineal.error" onclick={() => { audioTaller.clic(true); estado.error = !estado.error; onaccion('lineal.error'); }} aria-label="Inyectar un error"><span></span></button>
        <span class="etiqueta">ERROR</span>
        <span class="lectura">{estado.error ? 'en el bit 11' : 'ninguno'}</span>
      </div>
      <button type="button" class="boton-laton oir" data-ancla="lineal.tocar" aria-pressed={sonando} onclick={tocar}>
        <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'PARAR' : 'OÍR LA CINTA'}
      </button>
    </div>
    {#if estado$}<p class="dft-aviso">{estado$}.</p>{/if}
    {#if estado.secuencia === 'partitura'}
      <p class="dft-aviso tenue">La partitura no es al azar (tiene muchos ceros): su DEP no calza del todo con la de Lathi, que supone bits al azar.</p>
    {/if}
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
  .bits {
    position: absolute;
    left: 0;
    top: 4px;
    width: 768px;
    display: grid;
    grid-template-columns: repeat(32, 1fr);
  }
  .bit {
    height: 26px;
    border: 0;
    padding: 0;
    background: none;
    color: #ffd23f;
    font-family: var(--fuente-pixel);
    font-size: 10px;
  }
  .bit.mano:not(:disabled) {
    cursor: pointer;
  }
  .bit.mano:not(:disabled):hover {
    background: #3a3560;
  }
  .bit.roto {
    color: #ff5ca8;
  }
  .paginas {
    position: absolute;
    right: 6px;
    bottom: 2px;
    display: flex;
    gap: 4px;
  }
  .paginas button {
    border: 0;
    padding: 1px 8px;
    background: #3a3560;
    color: #e8e6f5;
    font-size: 11px;
    cursor: pointer;
  }
  .paginas button:disabled {
    opacity: 0.35;
  }
  .nombre.activo {
    color: #3ee0d0;
    font-weight: 700;
  }
  .rejilla {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    width: 208px;
  }
  .secuencias {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 6px;
    width: 208px;
  }
  .secuencias :global(.dft-fuente) {
    padding: 6px 2px;
    font-size: 7px;
  }
  .tenue {
    font-weight: 400;
    font-size: 12px;
  }
  .oir {
    width: 112px;
    align-self: center;
    justify-content: center;
    padding: 8px 4px;
    font-size: 8px;
  }
</style>
