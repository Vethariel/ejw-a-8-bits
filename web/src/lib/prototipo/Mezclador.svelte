<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { armonico, potenciaForma, potenciaMedida, potenciaParseval, sumaParcial, tablaDeOnda, tieneSaltos, valorForma, type Armonico } from '#lib/dsp/armonicos.ts';
  import { audioTaller } from './audio';
  import { leerCancion, muestrasCancion, PARTITURAS } from './cancion';
  import { hercios } from './hercios';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import type { EstadoMezclador, FormaMezclador } from './taller';

  // La tercera mesa (herramientas.md, «Módulo 2 — Mezclador de armónicos»):
  // la suma parcial de una serie de Fourier sobre la forma objetivo, las
  // barras de los coeficientes Cₙ y θₙ, armónicos que se apagan sueltos, el
  // ciclo de trabajo del pulso, la potencia acumulada (Parseval) y la oreja
  // de Gibbs. Suena como tono o como el timbre de la melodía de {cancion}.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoMezclador } = $props();

  const MAX_N = 32;
  const FORMAS: { id: FormaMezclador; nombre: string }[] = [
    { id: 'cuadrada', nombre: 'CUADRADA' },
    { id: 'triangular', nombre: 'TRIANGULAR' },
    { id: 'sierra', nombre: 'SIERRA' },
    { id: 'pulso', nombre: 'PULSO' },
    { id: 'libre', nombre: 'LIBRE' },
  ];
  const COLORES = ['#3ee0d0', '#ff5ca8', '#ffd23f', '#8fe07a', '#c08cff', '#ff9a4a'];

  // ── Los coeficientes ──────────────────────────────────────────────────
  /** Todos los armónicos de la forma, de n = 0 a 32, antes de apagar ninguno. */
  const serie = $derived<Armonico[]>(
    Array.from({ length: MAX_N + 1 }, (_, n) => (estado.forma === 'libre' ? estado.libres[n] : armonico(estado.forma, n, estado.ciclo))),
  );
  const apagado = (n: number) => estado.apagados.includes(n) || (n > 0 && estado.quitarPares && n % 2 === 0);
  const activo = (n: number) => n <= estado.N && !apagado(n);
  /** La suma parcial: los armónicos encendidos hasta N. */
  const suma = $derived<Armonico[]>(serie.map((a, n) => (activo(n) ? a : { C: 0, theta: 0 })));
  const objetivo = $derived(estado.forma === 'libre' ? null : estado.forma);

  // Potencia: la de la forma completa y la que reúnen los armónicos encendidos.
  const pSuma = $derived(potenciaParseval(suma));
  const pMedida = $derived(potenciaMedida(suma, 2048));
  const pTotal = $derived(objetivo ? potenciaForma(objetivo) : potenciaParseval(serie));
  const porcentaje = $derived(pTotal > 0 ? Math.min(1, pSuma / pTotal) : 0);

  /** El pico de la suma parcial, para la escala y para la oreja de Gibbs. */
  const muestrasPantalla = $derived(Array.from({ length: 512 }, (_, k) => sumaParcial(suma, k / 512)));
  const pico = $derived(Math.max(...muestrasPantalla));
  // Solo tiene sentido con la serie completa hasta N: sin armónicos apagados.
  const completa = $derived(!estado.quitarPares && !estado.apagados.some((n) => n <= estado.N));
  const gibbs = $derived(objetivo && tieneSaltos(objetivo) && estado.N >= 3 && completa ? Math.max(0, (pico - 1) / 2) : null);

  // ── Controles ─────────────────────────────────────────────────────────
  function elegirForma(f: FormaMezclador) {
    audioTaller.clic(true);
    if (f === 'libre' && estado.forma !== 'libre') estado.libres = serie.map((a) => ({ ...a }));
    estado.forma = f;
    onaccion('mezclador.forma');
  }
  /** Tocar la amplitud o la fase de un armónico vuelve libre la forma: ya no es la de la plantilla. */
  function fijarArmonico(cambio: Partial<Armonico>, ancla: string) {
    if (estado.forma !== 'libre') {
      estado.libres = serie.map((a) => ({ ...a }));
      estado.forma = 'libre';
    }
    Object.assign(estado.libres[estado.elegido], cambio);
    if (estado.elegido > estado.N) estado.N = estado.elegido;
    onaccion(ancla);
  }
  function alternarApagado() {
    audioTaller.clic(true);
    const n = estado.elegido;
    estado.apagados = estado.apagados.includes(n) ? estado.apagados.filter((k) => k !== n) : [...estado.apagados, n];
    onaccion('mezclador.apagar');
  }
  function alternar(campo: 'quitarPares' | 'verArmonicos', ancla: string) {
    audioTaller.clic(true);
    estado[campo] = !estado[campo];
    onaccion(ancla);
  }
  const F0_MIN = 55;
  const F0_MAX = 880;
  const aPerillaF0 = (f: number) => Math.log(f / F0_MIN) / Math.log(F0_MAX / F0_MIN);
  const aF0 = (v: number) => Math.round(F0_MIN * Math.pow(F0_MAX / F0_MIN, v));

  // ── Sonido ────────────────────────────────────────────────────────────
  const A_SONIDO = 0.3;
  const onda = $derived.by(() => {
    const real = new Float32Array(MAX_N + 1);
    const imag = new Float32Array(MAX_N + 1);
    suma.forEach((a, n) => {
      if (n === 0 || !a.C) return;
      real[n] = a.C * Math.cos(a.theta);
      imag[n] = -a.C * Math.sin(a.theta);
    });
    return { real, imag };
  });
  let sonando = $state(false);
  let melodia = $state(false);
  async function tocar() {
    await audioTaller.iniciar();
    if (audioTaller.fuente === 'mezclador') audioTaller.pararTono();
    else {
      audioTaller.pararVentana();
      audioTaller.tocarOnda(estado.f0, onda.real, onda.imag, A_SONIDO);
    }
    onaccion('mezclador.tocar');
  }
  $effect(() => {
    void [onda, estado.f0];
    if (sonando) audioTaller.ajustarOnda(estado.f0, onda.real, onda.imag);
  });

  // La melodía de {cancion} con este timbre: el bajo y la percusión, como siempre.
  const cancion = leerCancion()?.notas.length ? leerCancion()! : { notas: PARTITURAS[0].notas };
  function muestrasMelodia() {
    return muestrasCancion(cancion.notas, audioTaller.frecuenciaMuestreo, tablaDeOnda(suma));
  }
  async function alternarMelodia() {
    await audioTaller.iniciar();
    if (audioTaller.enBucle) audioTaller.pararVentana();
    else {
      audioTaller.pararTono();
      audioTaller.tocarBucle(muestrasMelodia());
    }
    onaccion('mezclador.melodia');
  }
  // Si el timbre cambia mientras suena la melodía, se vuelve a armar sin perder el compás.
  let espera: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    void suma;
    if (!melodia) return;
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (audioTaller.enBucle) audioTaller.tocarBucle(muestrasMelodia(), audioTaller.progresoVentana() ?? 0);
    }, 150);
  });

  // ── La pantalla ───────────────────────────────────────────────────────
  const SW = 256;
  const SH = 132;
  const BW = 256;
  const BH = 100;
  let pantalla: HTMLCanvasElement | undefined = $state();
  let barras: HTMLCanvasElement | undefined = $state();
  const escalaY = $derived(Math.max(1.3, ...muestrasPantalla.map(Math.abs)) * 1.05);

  $effect(() => {
    const ctx = pantalla?.getContext('2d');
    if (!ctx) return;
    void [suma, objetivo, estado.verArmonicos, estado.ciclo, escalaY];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, SW, SH);
    ctx.fillStyle = '#3a3560';
    for (let k = 1; k < 8; k++) ctx.fillRect(Math.round((SW * k) / 8), 0, 1, SH);
    for (let k = 1; k < 6; k++) ctx.fillRect(0, Math.round((SH * k) / 6), SW, 1);
    const yDe = (v: number) => SH / 2 - (v / escalaY) * (SH / 2 - 4);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, Math.round(yDe(0)), SW, 1);
    ctx.fillRect(SW / 2, 0, 1, SH);
    const trazo = (v: (u: number) => number, color: string, ancho: number, alfa: number) => {
      ctx.globalAlpha = alfa;
      ctx.strokeStyle = color;
      ctx.lineWidth = ancho;
      ctx.beginPath();
      for (let x = 0; x <= SW; x += 0.5) {
        const y = yDe(v((x / SW) * 2));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    // Dos periodos: la forma objetivo en gris, debajo; encima, la suma parcial.
    const forma = objetivo;
    if (forma) trazo((u) => valorForma(forma, u, estado.ciclo), '#c8c4e8', 3, 0.45);
    if (estado.verArmonicos) {
      let c = 0;
      suma.forEach((a, n) => {
        if (n === 0 || !a.C) return;
        trazo((u) => a.C * Math.cos(2 * Math.PI * n * u + a.theta), COLORES[c++ % COLORES.length], 1, 0.55);
      });
    }
    trazo((u) => sumaParcial(suma, u), '#3ee0d0', 4, 0.18);
    trazo((u) => sumaParcial(suma, u), '#3ee0d0', 1.5, 1);
  });

  // Las barras: Cₙ arriba (en gris punteado, lo que falta de la forma) y θₙ abajo.
  const ANCHO_BARRA = BW / (MAX_N + 1);
  const escalaC = $derived(Math.max(1.3, ...serie.map((a) => Math.abs(a.C))));
  $effect(() => {
    const ctx = barras?.getContext('2d');
    if (!ctx) return;
    void [suma, serie, estado.elegido, escalaC];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, BW, BH);
    const ALTO = 60;
    const BASE = 64;
    const FASE = 84;
    ctx.fillStyle = '#3a3560';
    ctx.fillRect(0, BASE, BW, 1);
    ctx.fillRect(0, FASE, BW, 1);
    ctx.fillRect(0, FASE - 12, BW, 1);
    ctx.fillRect(0, FASE + 12, BW, 1);
    serie.forEach((a, n) => {
      const x = Math.round(n * ANCHO_BARRA);
      const w = Math.max(2, Math.round(ANCHO_BARRA) - 2);
      if (n === estado.elegido) {
        ctx.fillStyle = 'rgb(255 210 63 / 0.18)';
        ctx.fillRect(x, 0, Math.round(ANCHO_BARRA), BH);
      }
      const h = Math.round((Math.abs(a.C) / escalaC) * ALTO);
      if (!h) return;
      if (activo(n)) {
        ctx.fillStyle = n === 0 ? '#ffd23f' : '#3ee0d0';
        ctx.fillRect(x + 1, BASE - h, w, h);
        // θₙ: un puntito entre −180° (abajo) y +180° (arriba).
        ctx.fillStyle = '#ff5ca8';
        ctx.fillRect(x + 1 + Math.floor(w / 2) - 1, Math.round(FASE - (a.theta / Math.PI) * 12) - 1, 3, 3);
      } else {
        ctx.fillStyle = '#8f8ab0';
        for (let y = BASE - h; y < BASE; y += 3) ctx.fillRect(x + 1, y, w, 1);
      }
    });
  });
  function elegirBarra(e: PointerEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const n = Math.max(0, Math.min(MAX_N, Math.floor(((e.clientX - r.left) / r.width) * (MAX_N + 1))));
    audioTaller.clic(true);
    estado.elegido = n;
    onaccion('mezclador.barras');
  }

  let raf = 0;
  onMount(() => {
    const leer = () => {
      sonando = audioTaller.fuente === 'mezclador';
      melodia = audioTaller.enBucle;
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    clearTimeout(espera);
    audioTaller.pararTono();
    audioTaller.pararVentana();
  });

  // ── La pizarra ────────────────────────────────────────────────────────
  const numero = (x: number, d = 0) => x.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (x: number, d = 0) => numero(x, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const grados = (r: number) => Math.round((r * 180) / Math.PI);
  const elegidoA = $derived(serie[estado.elegido]);
  const formula = $derived.by(() => {
    const plantilla: Record<FormaMezclador, string> = {
      cuadrada: `C_n = \\tfrac{4}{\\pi n}\\ \\ (n \\text{ impar})`,
      triangular: `C_n = \\tfrac{8}{\\pi^2 n^2}\\ \\ (n \\text{ impar})`,
      sierra: `C_n = \\tfrac{2}{\\pi n}`,
      pulso: `C_0 = 2d - 1,\\ \\ C_n = \\tfrac{4}{\\pi n}\\left|\\sin(\\pi n d)\\right|,\\ \\ d = ${tex(estado.ciclo * 100, 1)}\\,\\%`,
      libre: `\\text{forma libre: los } C_n \\text{ y } \\theta_n \\text{ son tuyos}`,
    };
    const n = estado.elegido;
    const lineas = [
      `x(t) = C_0 + \\sum_{n=1}^{${estado.N}} C_n \\cos(n\\omega_0 t + \\theta_n),\\ \\ f_0 = ${tex(estado.f0)}\\text{ Hz}`,
      plantilla[estado.forma],
      n === 0
        ? `C_0 = ${tex(elegidoA.C, 2)}\\ \\text{(el valor medio)}`
        : `C_{${n}} = ${tex(elegidoA.C, 2)},\\ \\ \\theta_{${n}} = ${grados(elegidoA.theta)}^\\circ,\\ \\ ${n} f_0 = ${tex(n * estado.f0)}\\text{ Hz}`,
      `P = C_0^2 + \\sum \\tfrac{C_n^2}{2} = ${tex(pSuma, 3)}\\ \\ \\text{(en el tiempo: } ${tex(pMedida, 3)}\\text{)}`,
    ];
    return lineas.map((l) => katex.renderToString(l, { throwOnError: false }));
  });
</script>

<!-- La pantalla de la suma y las barras, en el marco del mezclador. -->
<div class="pantalla fosforo" data-ancla="mezclador.pantalla">
  <canvas bind:this={pantalla} width={SW} height={SH}></canvas>
  <span class="nota-pantalla">dos periodos · {objetivo ? 'gris: la forma; ' : ''}azul: la suma de {estado.N} armónico{estado.N === 1 ? '' : 's'}</span>
  <button type="button" class="ver" data-ancla="mezclador.ver" aria-pressed={estado.verArmonicos} onclick={() => alternar('verArmonicos', 'mezclador.ver')}>
    {estado.verArmonicos ? 'ocultar' : 'ver'} cada armónico
  </button>
</div>
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="barras fosforo" data-ancla="mezclador.barras" onpointerdown={elegirBarra}>
  <canvas bind:this={barras} width={BW} height={BH}></canvas>
  <span class="rotulo c">Cₙ</span>
  <span class="rotulo th">θₙ</span>
  {#each { length: MAX_N + 1 } as _, n (n)}
    <span class="n" class:elegido={n === estado.elegido} style:left="{(n + 0.5) * ANCHO_BARRA * 2}px">{n}</span>
  {/each}
</div>

<div class="pizarra" data-ancla="formula" data-lado="abajo">
  {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
</div>

<div class="tablero">
  <div class="formas" role="radiogroup" aria-label="Forma objetivo" data-ancla="mezclador.forma">
    {#each FORMAS as f (f.id)}
      <button type="button" role="radio" class="forma" aria-checked={estado.forma === f.id} onclick={() => elegirForma(f.id)}>{f.nombre}</button>
    {/each}
  </div>

  <div class="fila">
    <div data-ancla="mezclador.armonicos">
      <Perilla valor={(estado.N - 1) / (MAX_N - 1)} paso={1 / (MAX_N - 1)} etiqueta="ARMÓNICOS" lectura="N = {estado.N}" oncambio={(v) => { estado.N = 1 + Math.round(v * (MAX_N - 1)); onaccion('mezclador.armonicos'); }} />
    </div>
    <div data-ancla="mezclador.nota">
      <Perilla valor={aPerillaF0(estado.f0)} paso={0.01} etiqueta="NOTA" lectura={hercios(estado.f0)} oncambio={(v) => { estado.f0 = aF0(v); onaccion('mezclador.nota'); }} />
    </div>
    <div data-ancla="mezclador.ciclo" class:inactiva={estado.forma !== 'pulso'}>
      <Perilla valor={estado.ciclo} paso={0.025} etiqueta="CICLO" lectura="d = {numero(estado.ciclo * 100, 1)} %" oncambio={(v) => { estado.ciclo = Math.min(0.975, Math.max(0.025, Math.round(v * 40) / 40)); onaccion('mezclador.ciclo'); }} />
    </div>
    <div class="palanca-con-nombre">
      <button type="button" class="palanca" class:abajo={estado.quitarPares} aria-pressed={estado.quitarPares} data-ancla="mezclador.pares" onclick={() => alternar('quitarPares', 'mezclador.pares')} aria-label="Quitar los armónicos pares"><span></span></button>
      <span class="etiqueta">PARES</span>
      <span class="lectura">{estado.quitarPares ? 'fuera' : 'dentro'}</span>
    </div>
  </div>

  <div class="fila elegido">
    <span class="cual placa">n = {estado.elegido}</span>
    <div data-ancla="mezclador.amplitud">
      <Perilla valor={Math.abs(elegidoA.C) / 1.3} paso={0.01} etiqueta="AMPLITUD" lectura="C = {numero(elegidoA.C, 2)}" oncambio={(v) => fijarArmonico({ C: Math.round(v * 130) / 100 * (estado.elegido === 0 && elegidoA.C < 0 ? -1 : 1) }, 'mezclador.amplitud')} />
    </div>
    <div data-ancla="mezclador.fase" class:inactiva={estado.elegido === 0}>
      <Perilla valor={(grados(elegidoA.theta) + 180) / 360} paso={1 / 72} etiqueta="FASE" lectura="θ = {grados(elegidoA.theta)}°" oncambio={(v) => fijarArmonico({ theta: ((Math.round(v * 72) * 5 - 180) * Math.PI) / 180 }, 'mezclador.fase')} />
    </div>
    <div class="palanca-con-nombre">
      <button type="button" class="palanca" class:abajo={apagado(estado.elegido)} aria-pressed={!apagado(estado.elegido)} data-ancla="mezclador.apagar" onclick={alternarApagado} aria-label="Encender o apagar el armónico {estado.elegido}"><span></span></button>
      <span class="etiqueta">ENCENDIDO</span>
      <span class="lectura">{apagado(estado.elegido) ? 'no' : estado.elegido > estado.N ? 'más allá de N' : 'sí'}</span>
    </div>
  </div>

  <div class="botones">
    <button type="button" class="boton-laton" data-ancla="mezclador.tocar" aria-pressed={sonando} onclick={tocar}>
      <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'CALLAR' : 'TOCAR LA NOTA'}
    </button>
    <button type="button" class="boton-laton" data-ancla="mezclador.melodia" aria-pressed={melodia} onclick={alternarMelodia}>
      <span class="lucecita" class:encendida={melodia}></span>{melodia ? 'PARAR' : 'EN LA MELODÍA'}
    </button>
  </div>
</div>

<!-- La potencia acumulada (Parseval) y la oreja de Gibbs, en el panel de arriba del televisor. -->
<div class="potencia" data-ancla="mezclador.potencia">
  <span class="placa">POTENCIA</span>
  <div class="medidor" role="meter" aria-label="Potencia reunida" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(porcentaje * 100)}>
    <span class="relleno" style:width="{porcentaje * 100}%"></span>
    <span class="tope" style:left="90%" title="90 %"></span>
    <span class="tope" style:left="99%" title="99 %"></span>
  </div>
  <p class="cifra"><strong>{numero(porcentaje * 100, 1)} %</strong> de la potencia {objetivo ? 'de la forma' : 'de todas las barras'}</p>
  {#if gibbs !== null}<p class="cifra">Oreja de Gibbs: {numero(gibbs * 100, 1)} % del salto</p>{/if}
</div>

<div class="parlante">
  <Parlante {onaccion} />
</div>

<style>
  .pantalla {
    position: absolute;
    left: 224px;
    top: 72px;
    width: 512px;
    height: 264px;
  }
  .barras {
    position: absolute;
    left: 224px;
    top: 356px;
    width: 512px;
    height: 224px;
    cursor: pointer;
  }
  canvas {
    width: 512px;
    image-rendering: pixelated;
  }
  .pantalla canvas {
    height: 264px;
  }
  .barras canvas {
    height: 200px;
  }
  .nota-pantalla {
    position: absolute;
    left: 8px;
    bottom: 6px;
    font-size: 12px;
    color: #8f8ab0;
  }
  .ver {
    position: absolute;
    right: 6px;
    top: 6px;
    border: 0;
    padding: 2px 8px;
    background: #3a3560;
    color: #e8e6f5;
    font-size: 12px;
    cursor: pointer;
  }
  .ver[aria-pressed='true'] {
    background: #ffd23f;
    color: #12101f;
  }
  .rotulo {
    position: absolute;
    left: 4px;
    font-size: 12px;
    color: #8f8ab0;
  }
  .rotulo.c {
    top: 2px;
  }
  .rotulo.th {
    top: 146px;
  }
  .n {
    position: absolute;
    top: 202px;
    transform: translateX(-50%);
    font-size: 10px;
    color: #8f8ab0;
  }
  .n.elegido {
    color: #ffd23f;
    font-weight: 700;
  }
  .pizarra {
    position: absolute;
    left: 804px;
    top: 80px;
    width: 376px;
    height: 156px;
    display: grid;
    align-content: start;
    gap: 5px;
    overflow: hidden;
    font-size: 12.5px;
    color: #eef0e6;
  }
  .linea {
    display: block;
    white-space: nowrap;
  }
  .tablero {
    position: absolute;
    left: 804px;
    top: 264px;
    width: 368px;
    display: grid;
    gap: 10px;
  }
  .formas {
    display: flex;
    justify-content: space-between;
  }
  .forma {
    padding: 6px 5px;
    border: 0;
    background: #3a2a1c;
    color: #e8d9b0;
    font-family: var(--fuente-pixel);
    font-size: 7px;
    cursor: pointer;
    box-shadow: 0 0 0 2px var(--t-contorno);
  }
  .forma[aria-checked='true'] {
    background: #12101f;
    color: #3ee0d0;
    box-shadow:
      0 0 0 2px #3ee0d0,
      0 0 8px #3ee0d0;
  }
  .fila {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin: 0 -10px;
  }
  .fila.elegido {
    align-items: center;
  }
  .cual {
    font-size: 9px;
  }
  .inactiva {
    opacity: 0.35;
    pointer-events: none;
  }
  .palanca-con-nombre {
    display: grid;
    justify-items: center;
    gap: 6px;
    width: 84px;
    padding-top: 4px;
  }
  .palanca-con-nombre .etiqueta {
    margin-top: 6px;
    font-family: var(--fuente-pixel);
    font-size: 8px;
    color: var(--t-contorno);
  }
  .palanca-con-nombre .lectura {
    margin-top: -4px;
    font-size: 14px;
    font-weight: 700;
    color: var(--t-contorno);
    white-space: nowrap;
  }
  .palanca {
    position: relative;
    width: 32px;
    height: 56px;
    border: 0;
    background: #3a2a1c;
    box-shadow:
      0 0 0 3px #c9a03a,
      inset 0 0 0 3px #1a0f0a;
    cursor: pointer;
  }
  .palanca span {
    position: absolute;
    left: 8px;
    top: 6px;
    width: 16px;
    height: 20px;
    background: #e8c860;
    box-shadow: inset -3px -3px 0 #a07a2a;
    transition: top 0.08s steps(2);
  }
  .palanca.abajo span {
    top: 30px;
  }
  .botones {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .botones .boton-laton {
    justify-content: center;
    font-size: 9px;
  }
  .potencia {
    position: absolute;
    left: 1244px;
    top: 136px;
    width: 268px;
    display: grid;
    gap: 8px;
  }
  .medidor {
    position: relative;
    height: 22px;
    background: #12101f;
    box-shadow: 0 0 0 2px var(--t-contorno);
  }
  .relleno {
    position: absolute;
    inset: 0 auto 0 0;
    background: #3ee0d0;
  }
  .tope {
    position: absolute;
    top: -3px;
    bottom: -3px;
    width: 2px;
    background: #ffd23f;
  }
  .cifra {
    margin: 0;
    font-size: 14px;
    color: var(--t-contorno);
  }
  .parlante {
    position: absolute;
    left: 1244px;
    top: 296px;
    width: 264px;
  }
</style>
