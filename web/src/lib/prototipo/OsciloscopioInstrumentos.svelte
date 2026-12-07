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
  let sonando = $state(false);

  // Pantalla: ventana fija de 10 ms, para que «más vueltas» se vea más juntas.
  const VENTANA = 0.01;
  const PW = 312;
  const PH = 180;
  const PANTALLA = { x: 232, y: 152, w: 624, h: 360 };
  let lienzo: HTMLCanvasElement | undefined = $state();

  const numero = (x: number, d = 0) => x.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (x: number, d = 0) => numero(x, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const ecuacion = $derived(
    katex.renderToString(`x(t) = ${tex(sonando ? A : 0, 2)}\\cos(2\\pi\\cdot ${tex(f)}\\,t)`, { throwOnError: false }),
  );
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

  function encender() {
    estado.osc = true;
    audioTaller.clic();
    onaccion('osciloscopio.interruptor');
  }

  function dibujar() {
    const ctx = lienzo?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    ctx.fillStyle = '#3a3560';
    for (let k = 1; k < 10; k++) ctx.fillRect(Math.round((PW * k) / 10), 0, 1, PH);
    for (let k = 1; k < 8; k++) ctx.fillRect(0, Math.round((PH * k) / 8), PW, 1);
    if (estado.marcaPeriodo) {
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(Math.round((PW * 0.0025) / VENTANA), 0, 2, PH);
    }
    const amp = sonando ? A : 0;
    const y = (x: number) => PH / 2 - amp * (PH / 2 - 8) * Math.cos((2 * Math.PI * f * x * VENTANA) / PW);
    for (const [ancho, alfa] of [
      [5, 0.18],
      [2, 1],
    ] as const) {
      ctx.globalAlpha = alfa;
      ctx.strokeStyle = '#3ee0d0';
      ctx.lineWidth = ancho;
      ctx.beginPath();
      for (let x = 0; x <= PW; x++) (x === 0 ? ctx.moveTo : ctx.lineTo).call(ctx, x, y(x));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  $effect(() => {
    void [f, A, sonando, estado.osc, estado.marcaPeriodo];
    dibujar();
  });

  // Anclas sobre la onda, en píxeles del escenario: una vuelta, la altura y la marca.
  const anchoVuelta = $derived((PANTALLA.w * periodo) / VENTANA);
  const altoOnda = $derived((A * (PANTALLA.h / 2 - 16)) || 20);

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
    {#if estado.formula}
      <div class="ecuacion">
        {@html ecuacion}
        {#if estado.verPeriodo}<span class="periodo">T = 1/f = {numero(periodo * 1000, 2)} ms</span>{/if}
      </div>
    {/if}
    <span class="escala">1 ms por división</span>
  </div>
  <span class="ancla" data-ancla="osciloscopio.ciclo" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y + 20}px" style:width="{anchoVuelta}px" style:height="{PANTALLA.h - 40}px"></span>
  <span class="ancla" data-ancla="osciloscopio.periodo" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y + PANTALLA.h / 2 - altoOnda}px" style:width="{anchoVuelta}px" style:height="10px"></span>
  <span class="ancla" data-ancla="osciloscopio.altura" data-lado="der" style:left="{PANTALLA.x + 2}px" style:top="{PANTALLA.y + PANTALLA.h / 2 - altoOnda}px" style:width="8px" style:height="{altoOnda}px"></span>
  <span class="ancla" data-ancla="osciloscopio.marca_periodo" data-lado="der" style:left="{PANTALLA.x + (PANTALLA.w * 0.0025) / VENTANA - 4}px" style:top="{PANTALLA.y + PANTALLA.h - 70}px" style:width="8px" style:height="40px"></span>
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
    <div data-ancla="generador.papelito">
      <Perilla valor={0} etiqueta="FASE" lectura="0°" tapada />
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
  .ecuacion {
    position: absolute;
    left: 14px;
    top: 10px;
    display: grid;
    gap: 2px;
    padding: 2px 8px;
    background: rgb(18 16 31 / 0.85);
    font-size: 22px;
    color: #e8e6f5;
  }
  .periodo {
    font-size: 16px;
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
