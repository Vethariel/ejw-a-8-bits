<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { audioTaller } from './audio';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import type { EstadoOsciloscopio } from './taller';

  // La primera mesa en marcha (M0-E05 en adelante): el osciloscopio con su
  // interruptor, el generador con sus perillas, la fórmula en vivo y el panel
  // del parlante. Cada control guarda su valor en estado.controles, para que
  // el motor de escenas evalúe metas y ajustes; cada parte es un ancla.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoOsciloscopio } = $props();

  // Frecuencia en escala logarítmica, de 110 a 1760 Hz (cuatro octavas).
  const F_MIN = 110;
  const F_MAX = 1760;
  const aPerilla = (f: number) => Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN);
  const aFrecuencia = (v: number) => F_MIN * Math.pow(F_MAX / F_MIN, v);

  const f = $derived(estado.controles['generador.frecuencia'] ?? 220);
  const A = $derived(estado.controles['generador.amplitud'] ?? 0.5);
  /** La fase, en grados. No cambia lo que suena: con un tono solo, no se oye (M0-E06). */
  const fase = $derived(estado.controles['generador.fase'] ?? 0);
  let sonando = $state(false);

  // Pantalla: ventana fija de 10 ms, para que «más vueltas» se vea más juntas.
  const VENTANA = 0.01;
  const PW = 312;
  const PH = 180;
  const PANTALLA = { x: 232, y: 152, w: 624, h: 360 };
  let lienzo: HTMLCanvasElement | undefined = $state();

  const numero = (x: number, d = 0) => x.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (x: number, d = 0) => numero(x, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const linea = (t: string) => katex.renderToString(t, { throwOnError: false });
  const ecuacion = $derived(
    linea(
      estado.faseDestapada
        ? `x(t) = ${tex(sonando ? A : 0, 2)}\\cos(2\\pi\\cdot ${tex(f)}\\,t + ${tex(fase)}^\\circ)`
        : `x(t) = ${tex(sonando ? A : 0, 2)}\\cos(2\\pi\\cdot ${tex(f)}\\,t)`,
    ),
  );
  // M0-E07: potencia, valor RMS y decibelios, con los valores de ahora.
  const P = $derived((A * A) / 2);
  const rms = $derived(Math.sqrt(P));
  const dB = $derived(estado.pRef ? 10 * Math.log10(P / estado.pRef) : 0);
  const lineaP = $derived(linea(`P = \\frac{1}{T}\\int_T |x(t)|^2\\,dt = \\frac{A^2}{2} = ${tex(P, 2)}`));
  const lineaRms = $derived(
    linea(
      estado.formulaRms === 'oculto'
        ? `\\text{valor RMS} = \\sqrt{P} = \\;?`
        : estado.formulaRms === 'completo'
          ? `\\text{valor RMS} = \\sqrt{P} = \\tfrac{A}{\\sqrt{2}} \\approx 0{,}707\\cdot A = ${tex(rms, 2)}`
          : `\\text{valor RMS} = \\sqrt{P} \\approx ${tex(rms, 2)}`,
    ),
  );
  const lineaDb = $derived(linea(`\\text{dB} = 10\\log_{10}(P_1/P_2) = ${tex(Math.abs(dB) < 0.05 ? 0 : dB, 1)}`));
  const periodo = $derived(1 / f);

  function fijar(ancla: string, v: number) {
    estado.controles[ancla] = v;
    if (sonando) audioTaller.ajustarTono(estado.controles['generador.frecuencia'], estado.controles['generador.amplitud']);
    onaccion(ancla);
  }

  function tocar() {
    if (audioTaller.fuente === 'generador') {
      audioTaller.pararTono();
      sonando = false;
    } else {
      audioTaller.pararTono();
      audioTaller.tocarTono(f, A);
      sonando = true;
    }
    onaccion('generador.tocar');
  }

  /** «¼ de vuelta = 90°», en vivo con la perilla (M0-E06-24). */
  const FRACCIONES: Record<number, string> = { 0: '0', 45: '⅛', 90: '¼', 120: '⅓', 180: '½', 240: '⅔', 270: '¾', 360: '1' };
  const anotacionFase = $derived.by(() => {
    const g = Math.round(fase);
    const nombre = FRACCIONES[g] ?? numero(g / 360, 2);
    return `${nombre} de vuelta = ${g}°`;
  });

  function destapar() {
    estado.faseDestapada = true;
    audioTaller.clic(true);
    onaccion('generador.papelito');
  }

  function encender() {
    estado.osc = true;
    audioTaller.clic();
    onaccion('osciloscopio.interruptor');
  }

  // Geometría de la pantalla (píxeles del lienzo). Con la onda al cuadrado
  // (M0-E07), la pantalla se divide: la onda arriba y |x(t)|² abajo,
  // alineadas en el tiempo.
  const dividido = $derived(!!estado.cuadrado);
  const yc = $derived(dividido ? 45 : PH / 2);
  const escalaOnda = $derived(dividido ? 38 : PH / 2 - 8);
  const YB = PH - 8;
  const ESCALA_CUADRADO = 72;
  const ANCLA_MARCA = 'osciloscopio.cuadrado';
  const marca = $derived(estado.controles[ANCLA_MARCA] ?? 0.85);
  const marcaVisible = $derived(estado.pedido === ANCLA_MARCA || !!estado.mediaCuadrado);

  function trazar(ctx: CanvasRenderingContext2D, y: (x: number) => number, color: string, ancho = 2, alfa = 1) {
    ctx.globalAlpha = alfa;
    ctx.strokeStyle = color;
    ctx.lineWidth = ancho;
    ctx.beginPath();
    for (let x = 0; x <= PW; x++) (x === 0 ? ctx.moveTo : ctx.lineTo).call(ctx, x, y(x));
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function dibujar() {
    const ctx = lienzo?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    ctx.fillStyle = '#3a3560';
    for (let k = 1; k < 10; k++) ctx.fillRect(Math.round((PW * k) / 10), 0, 1, PH);
    for (let k = 1; k < 8; k++) ctx.fillRect(0, Math.round((PH * k) / 8), PW, 1);
    if (dividido) {
      ctx.fillStyle = '#8f8ab0';
      ctx.fillRect(0, PH / 2, PW, 1);
    }
    if (estado.marcaPeriodo) {
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(Math.round((PW * 0.0025) / VENTANA), 0, 2, dividido ? PH / 2 : PH);
    }
    // El eje de tiempo va atado al reloj del generador, no al disparo: así la fase se ve (herramientas.md).
    const valor = (fr: number, a: number, grados: number) => (x: number) =>
      a * Math.cos((2 * Math.PI * fr * x * VENTANA) / PW + (grados * Math.PI) / 180);
    const enOnda = (v: (x: number) => number) => (x: number) => yc - v(x) * escalaOnda;
    if (estado.sombra) trazar(ctx, enOnda(valor(estado.sombra.f, estado.sombra.A, estado.sombra.fase)), '#8f8ab0', 3, 0.55);
    if (estado.lineaCero) {
      ctx.fillStyle = '#e8e6f5';
      ctx.fillRect(0, 0, 2, PH);
    }
    const amp = sonando ? A : 0;
    const v = valor(f, amp, fase);
    // La media de la onda es cero: lo de arriba y lo de abajo, del mismo color (M0-E07-10).
    if (estado.mediaCero) {
      ctx.fillStyle = 'rgb(62 224 208 / 0.18)';
      for (let x = 0; x <= PW; x++) {
        const y = enOnda(v)(x);
        ctx.fillRect(x, Math.min(y, yc), 1, Math.abs(y - yc));
      }
      ctx.fillStyle = '#e8e6f5';
      for (let x = 0; x < PW; x += 6) ctx.fillRect(x, yc, 3, 1);
    }
    if (estado.lineaRms) {
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(0, Math.round(yc - amp * Math.SQRT1_2 * escalaOnda), PW, 1);
    }
    trazar(ctx, enOnda(v), '#3ee0d0', 5, 0.18);
    trazar(ctx, enOnda(v), '#3ee0d0', 2, 1);

    if (dividido) {
      const enCuadrado = (c: number) => YB - c * ESCALA_CUADRADO;
      const techo = enCuadrado(amp * amp);
      if (estado.mediaCuadrado) {
        // Las puntas de las jorobas caen a los huecos: queda una franja plana a la mitad del techo.
        ctx.fillStyle = 'rgb(255 92 168 / 0.25)';
        const media = enCuadrado((amp * amp) / 2);
        ctx.fillRect(0, media, PW, YB - media);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(0, Math.round(media), PW, 2);
      }
      ctx.fillStyle = 'rgb(255 92 168 / 0.6)';
      for (let x = 0; x < PW; x += 6) ctx.fillRect(x, Math.round(techo), 3, 1);
      trazar(ctx, (x) => enCuadrado(v(x) ** 2), '#ff5ca8', 4, 0.2);
      trazar(ctx, (x) => enCuadrado(v(x) ** 2), '#ff5ca8', 2, 1);
      if (marcaVisible) {
        ctx.fillStyle = '#e8e6f5';
        const y = Math.round(enCuadrado(marca * amp * amp));
        for (let x = 0; x < PW; x += 4) ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  $effect(() => {
    void [f, A, fase, sonando, marca, marcaVisible, dividido, estado.osc, estado.marcaPeriodo, estado.sombra, estado.lineaCero];
    void [estado.mediaCero, estado.mediaCuadrado, estado.lineaRms];
    dibujar();
  });

  // El marcador del reto de marcar (M0-E07-25): se arrastra o se mueve con las flechas.
  let arrastrando = false;
  function marcarEn(e: PointerEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const yLienzo = PH / 2 + ((e.clientY - r.top) / r.height) * (PH / 2);
    const amp2 = Math.max(0.01, A * A);
    fijar(ANCLA_MARCA, Math.max(0, Math.min(1.3, (YB - yLienzo) / (ESCALA_CUADRADO * amp2))));
  }
  function teclasMarca(e: KeyboardEvent) {
    const paso = e.shiftKey ? 0.1 : 0.02;
    if (e.key === 'ArrowUp') fijar(ANCLA_MARCA, Math.min(1.3, marca + paso));
    else if (e.key === 'ArrowDown') fijar(ANCLA_MARCA, Math.max(0, marca - paso));
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  // Anclas sobre la onda, en píxeles del escenario: una vuelta, la altura y la marca.
  const anchoVuelta = $derived((PANTALLA.w * periodo) / VENTANA);
  const centroOnda = $derived(PANTALLA.y + yc * 2);
  const altoOnda = $derived(A * escalaOnda * 2 || 20);
  const yTecho = $derived(PANTALLA.y + (YB - A * A * ESCALA_CUADRADO) * 2);

  // Si el motor mueve un control (Stereo gira la perilla, M0-E08-24; una versión A/B), el tono lo sigue.
  $effect(() => {
    void [f, A];
    if (audioTaller.fuente === 'generador') audioTaller.ajustarTono(f, A);
  });

  let raf = 0;
  onMount(() => {
    const leer = () => {
      sonando = audioTaller.fuente === 'generador';
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    audioTaller.pararTono();
  });
</script>

<!-- El osciloscopio: la zona de estudio, fósforo dentro del marco de latón. -->
{#if estado.osc}
  <div class="pantalla fosforo" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y}px">
    <canvas bind:this={lienzo} width={PW} height={PH}></canvas>
    <span class="escala">1 ms por división</span>
  </div>
  <span class="ancla" data-ancla="osciloscopio.ciclo" style:left="{PANTALLA.x}px" style:top="{centroOnda - altoOnda}px" style:width="{anchoVuelta}px" style:height="{altoOnda * 2}px"></span>
  <span class="ancla" data-ancla="osciloscopio.periodo" style:left="{PANTALLA.x}px" style:top="{centroOnda - altoOnda}px" style:width="{anchoVuelta}px" style:height="10px"></span>
  <span class="ancla" data-ancla="osciloscopio.altura" data-lado="der" style:left="{PANTALLA.x + 2}px" style:top="{centroOnda - altoOnda}px" style:width="8px" style:height="{altoOnda}px"></span>
  {#if dividido}
    <span class="ancla" data-ancla="osciloscopio.cuadrado" data-lado="izq" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y + PANTALLA.h / 2}px" style:width="{PANTALLA.w}px" style:height="{PANTALLA.h / 2}px"></span>
    <span class="ancla" data-ancla="osciloscopio.cuadrado.techo" data-lado="izq" data-anotacion="A² = {numero(A * A, 2)}" style:left="{PANTALLA.x}px" style:top="{yTecho - 2}px" style:width="4px" style:height="4px"></span>
    {#if estado.pedido === ANCLA_MARCA}
      <div
        class="marcador"
        role="slider"
        tabindex="0"
        aria-label="Altura media de la curva de abajo"
        aria-valuemin={0}
        aria-valuemax={130}
        aria-valuenow={Math.round(marca * 100)}
        style:left="{PANTALLA.x}px"
        style:top="{PANTALLA.y + PANTALLA.h / 2}px"
        style:width="{PANTALLA.w}px"
        style:height="{PANTALLA.h / 2}px"
        onpointerdown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          arrastrando = true;
          marcarEn(e);
        }}
        onpointermove={(e) => arrastrando && marcarEn(e)}
        onpointerup={() => (arrastrando = false)}
        onkeydown={teclasMarca}
      ></div>
    {/if}
  {/if}
  <span class="ancla" data-ancla="osciloscopio.inicio" data-lado="der" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y + PANTALLA.h - 70}px" style:width="4px" style:height="40px"></span>
  <span class="ancla" data-ancla="osciloscopio.marca_periodo" data-lado="der" style:left="{PANTALLA.x + (PANTALLA.w * 0.0025) / VENTANA - 4}px" style:top="{PANTALLA.y + PANTALLA.h - 70}px" style:width="8px" style:height="40px"></span>
{/if}
<!-- La pizarra: la fórmula en vivo, en tiza, junto al osciloscopio y fuera de su pantalla. -->
{#if estado.pizarraTapada}
  <span class="trapito-pizarra" title="Tapada con el trapito: hay que decidir de oído"></span>
{/if}
{#if estado.formula}
  <div class="pizarra" data-ancla="formula.phi" data-lado="izq">
    {@html ecuacion}
    {#if estado.verPeriodo}<span class="periodo">T = 1/f = {numero(periodo * 1000, 2)} ms</span>{/if}
    {#if estado.formulaPotencia}<span class="linea" data-ancla="formula.P" data-lado="izq">{@html lineaP}</span>{/if}
    {#if estado.formulaRms}<span class="linea">{@html lineaRms}</span>{/if}
    {#if estado.formulaDb}<span class="linea">{@html lineaDb}</span>{/if}
  </div>
{/if}

<button
  type="button"
  class="interruptor"
  data-ancla="osciloscopio.interruptor"
  aria-label="Interruptor del osciloscopio"
  aria-pressed={estado.osc}
  onclick={encender}
></button>
<span class="placa rotulo-osc">OSCILOSCOPIO</span>

<!-- El generador. -->
<div class="generador">
  <div class="cabecera">
    <span class="placa">GENERADOR</span>
    <button type="button" class="boton-laton" data-ancla="generador.tocar" aria-pressed={sonando} onclick={tocar}>
      <span class="lucecita ambar" class:encendida={sonando}></span>
      {sonando ? 'CALLAR' : 'TONO'}
    </button>
  </div>
  <div class="perillas">
    <div data-ancla="generador.frecuencia">
      <Perilla valor={aPerilla(f)} etiqueta="FRECUENCIA" lectura="{numero(f)} Hz" oncambio={(v) => fijar('generador.frecuencia', aFrecuencia(v))} />
    </div>
    <div data-ancla="generador.amplitud">
      <Perilla valor={A} etiqueta="AMPLITUD" lectura={numero(A, 2)} oncambio={(v) => fijar('generador.amplitud', v)} />
    </div>
    <div data-ancla={estado.faseDestapada ? 'generador.fase' : 'generador.papelito'} data-anotacion={estado.faseDestapada ? anotacionFase : undefined}>
      <Perilla
        valor={fase / 360}
        etiqueta="FASE"
        lectura="{numero(fase)}°"
        tapada={!estado.faseDestapada}
        ondestapar={destapar}
        oncambio={(v) => fijar('generador.fase', v * 360)}
      />
    </div>
  </div>
</div>

<div class="parlante">
  <Parlante {onaccion} />
</div>

<div class="atajos papelito" aria-label="Atajos de teclado">
  <span>Intro · seguir</span>
  <span>Espacio · pausa</span>
  <span>R · repetir</span>
  <span>← → · banderitas</span>
  <span>M · silencio</span>
</div>
{#if estado.hoja === 'colgada'}
  <div class="colgada papelito">
    <strong>Lo que vas a poder hacer</strong>
    <span>Hoja de taller · 6 puntos</span>
  </div>
{/if}

<style>
  .pantalla {
    position: absolute;
    width: 624px;
    height: 360px;
  }
  .pantalla canvas {
    width: 624px;
    height: 360px;
    image-rendering: pixelated;
  }
  .pizarra {
    position: absolute;
    left: 916px;
    top: 140px;
    width: 276px;
    height: 216px;
    display: grid;
    align-content: start;
    gap: 6px;
    overflow: hidden;
    font-size: 13.5px;
    color: #eef0e6;
    text-shadow: 0 0 1px rgb(238 240 230 / 0.6);
  }
  .trapito-pizarra {
    position: absolute;
    left: 906px;
    top: 128px;
    width: 300px;
    height: 240px;
    background: repeating-linear-gradient(45deg, #9a8a6a 0 8px, #8a7a5a 8px 16px);
    box-shadow:
      0 0 0 3px #2a1a10,
      6px 8px 0 2px rgb(0 0 0 / 0.3);
    transform: rotate(2deg);
    z-index: 3;
  }
  .linea {
    display: block;
  }
  .marcador {
    position: absolute;
    cursor: ns-resize;
    touch-action: none;
  }
  .marcador:focus-visible {
    outline: 3px solid var(--t-ambar-claro);
  }
  .periodo {
    font-size: 14px;
    color: #ffd23f;
  }
  .escala {
    position: absolute;
    right: 12px;
    bottom: 8px;
    font-size: 14px;
    color: #8f8ab0;
  }
  .ancla {
    position: absolute;
    pointer-events: none;
  }
  .interruptor {
    position: absolute;
    left: 792px;
    top: 528px;
    width: 56px;
    height: 32px;
    background: none;
    cursor: pointer;
  }
  .rotulo-osc {
    position: absolute;
    left: 470px;
    top: 528px;
  }
  .generador {
    position: absolute;
    left: 924px;
    top: 404px;
    width: 256px;
  }
  .cabecera {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .perillas {
    display: flex;
    justify-content: space-between;
    margin: 0 -6px;
  }
  .parlante {
    position: absolute;
    left: 1244px;
    top: 296px;
    width: 264px;
  }
  .atajos {
    position: absolute;
    left: 452px;
    top: 612px;
    width: 136px;
    padding: 6px 8px;
    display: grid;
    gap: 1px;
    font-size: 12px;
    font-weight: 700;
    transform: rotate(-3deg);
  }
  .colgada {
    position: absolute;
    left: 196px;
    top: 640px;
    width: 236px;
    padding: 18px 14px 12px;
    display: grid;
    gap: 6px;
    font-size: 15px;
    transform: rotate(-1.5deg);
  }
  .colgada strong {
    font-family: var(--fuente-pixel);
    font-size: 10px;
    line-height: 1.5;
  }
</style>
