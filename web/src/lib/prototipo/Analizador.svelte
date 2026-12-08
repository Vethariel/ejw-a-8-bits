<script lang="ts">
  import { audioTaller } from './audio';
  import { hercios } from './hercios';
  import type { EstadoOsciloscopio } from './taller';

  // El analizador (M0-E10): el mapa de las frecuencias, de 20 Hz a 20 kHz en
  // escala logarítmica (de 100 a 1000 Hz hay el mismo trecho que de 1000 a
  // 10 000). Un tono es una sola raya: su sitio es la frecuencia y su altura,
  // la amplitud. Guarda la apuesta del estudiante y las marcas de su oído.
  let {
    estado,
    f,
    A,
    sonando,
    onaccion,
    x,
    y,
  }: {
    estado: EstadoOsciloscopio;
    f: number;
    A: number;
    sonando: boolean;
    onaccion: (ancla: string) => void;
    x: number;
    y: number;
  } = $props();

  const W = 624;
  const H = 172;
  const PW = W / 2;
  const PH = H / 2;
  const F_MIN = 20;
  const F_MAX = 20000;
  // Lo que se sale del mapa no tiene raya: una flechita en el borde, con su frecuencia (M0-E11-21).
  const fuera = $derived(sonando ? (f < F_MIN * 0.98 ? 'izq' : f > F_MAX * 1.02 ? 'der' : null) : null);
  /** Altura del eje, en píxeles del lienzo: debajo van los números. */
  const EJE = PH - 14;
  const aX = (fr: number) => (Math.log10(Math.min(F_MAX, Math.max(F_MIN, fr)) / F_MIN) / Math.log10(F_MAX / F_MIN)) * PW;
  const aF = (px: number) => F_MIN * Math.pow(F_MAX / F_MIN, Math.min(1, Math.max(0, px / PW)));
  const MARCAS = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
  const nombreMarca = (m: number) => (m >= 1000 ? `${m / 1000}k` : `${m}`);

  let lienzo: HTMLCanvasElement | undefined = $state();
  const ANCLA_APUESTA = 'analizador.apuesta';
  const apuesta = $derived(estado.controles[ANCLA_APUESTA]);
  const marcando = $derived(estado.pedido === ANCLA_APUESTA);
  const tapados = $derived(!!estado.numerosTapados);
  const rayaVisible = $derived(sonando && f >= F_MIN * 0.98 && f <= F_MAX * 1.02);

  function dibujar() {
    const ctx = lienzo?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    ctx.fillStyle = '#3a3560';
    for (const m of MARCAS) ctx.fillRect(Math.round(aX(m)), 0, 1, EJE);
    for (let k = 1; k < 4; k++) ctx.fillRect(0, Math.round((EJE * k) / 4), PW, 1);
    // La franja que oye el estudiante (M0-E10-85).
    if (estado.franja && estado.oidoGrave && estado.oidoAgudo) {
      ctx.fillStyle = 'rgb(255 210 63 / 0.16)';
      const x0 = aX(estado.oidoGrave);
      ctx.fillRect(x0, 0, aX(estado.oidoAgudo) - x0, EJE);
    }
    // El eje.
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, EJE, PW, 1);
    for (const m of MARCAS) ctx.fillRect(Math.round(aX(m)), EJE, 1, 3);
    // La rayita de la apuesta (M0-E10-44): punteada, hasta que la franja la desvanece.
    if (apuesta !== undefined && (marcando || estado.apuestaVisible)) {
      ctx.fillStyle = estado.franja ? 'rgb(255 92 168 / 0.25)' : '#ff5ca8';
      const ax = Math.round(aX(apuesta));
      for (let yy = 0; yy < EJE; yy += 5) ctx.fillRect(ax - 1, yy, 2, 3);
    }
    // Las marcas de los barridos: donde el estudiante dejó de oír.
    for (const m of [estado.oidoAgudo, estado.oidoGrave]) {
      if (!m) continue;
      ctx.fillStyle = '#e8e6f5';
      const mx = Math.round(aX(m));
      ctx.fillRect(mx - 1, EJE - 10, 2, 10);
      ctx.fillRect(mx - 3, EJE - 12, 6, 2);
    }
    // La raya del tono: su sitio es la frecuencia; su altura, la amplitud.
    if (rayaVisible) {
      const alto = Math.max(1, A * (EJE - 4));
      const rx = Math.round(aX(f));
      ctx.fillStyle = 'rgb(62 224 208 / 0.3)';
      ctx.fillRect(rx - 2, EJE - alto, 5, alto);
      ctx.fillStyle = '#3ee0d0';
      ctx.fillRect(rx - 1, EJE - alto, 2, alto);
    }
  }
  $effect(() => {
    void [f, A, rayaVisible, apuesta, marcando, estado.franja, estado.oidoAgudo, estado.oidoGrave, estado.apuestaVisible, estado.analizador, lienzo];
    if (estado.analizador) dibujar();
  });

  function encender() {
    estado.analizador = true;
    audioTaller.clic();
    onaccion('analizador.interruptor');
  }

  // La apuesta se arrastra por el eje o se mueve con las flechas.
  let arrastrando = false;
  function marcarEn(e: PointerEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    estado.controles[ANCLA_APUESTA] = Math.round(aF(((e.clientX - r.left) / r.width) * PW));
    estado.apuestaVisible = true;
    onaccion(ANCLA_APUESTA);
  }
  function teclas(e: KeyboardEvent) {
    const actual = apuesta ?? 10000;
    const factor = e.shiftKey ? 1.25 : 1.03;
    if (e.key === 'ArrowRight') estado.controles[ANCLA_APUESTA] = Math.min(F_MAX, Math.round(actual * factor));
    else if (e.key === 'ArrowLeft') estado.controles[ANCLA_APUESTA] = Math.max(F_MIN, Math.round(actual / factor));
    else return;
    estado.apuestaVisible = true;
    e.preventDefault();
    e.stopPropagation();
    onaccion(ANCLA_APUESTA);
  }

  const px = (fr: number) => (aX(fr) / PW) * W;
</script>

{#if estado.analizador}
  <div class="pantalla fosforo" data-ancla="analizador" style:left="{x}px" style:top="{y}px">
    <canvas bind:this={lienzo} width={PW} height={PH} data-ancla="analizador.apuesta"></canvas>
    <span class="rotulo">ANALIZADOR</span>
    {#each MARCAS as m (m)}
      <span class="numero" style:left="{px(m)}px">{nombreMarca(m)}</span>
    {/each}
    {#if !tapados}
      {#each [estado.oidoAgudo, estado.oidoGrave] as m, k (k)}
        {#if m && (k === 0 ? estado.agudoVisible : estado.graveVisible)}
          <span class="cifra" style:left="{px(m)}px" style:top="{k === 0 ? 4 : 26}px" style:transform={px(m) < 50 ? 'none' : px(m) > W - 50 ? 'translateX(-100%)' : 'translateX(-50%)'}>{hercios(m)}</span>
        {/if}
      {/each}
    {/if}
    {#if marcando}
      <div
        class="marcador"
        role="slider"
        tabindex="0"
        aria-label="Hasta dónde crees que vas a oír"
        aria-valuemin={F_MIN}
        aria-valuemax={F_MAX}
        aria-valuenow={apuesta ?? 10000}
        aria-valuetext={hercios(apuesta ?? 10000)}
        onpointerdown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          arrastrando = true;
          marcarEn(e);
        }}
        onpointermove={(e) => arrastrando && marcarEn(e)}
        onpointerup={() => (arrastrando = false)}
        onkeydown={teclas}
      ></div>
      <span class="lectura" style:left="{px(apuesta ?? 10000)}px">{hercios(apuesta ?? 10000)}</span>
    {/if}
  </div>
  {#if fuera}
    <span class="flechita {fuera}" data-ancla="analizador.flechita" data-lado={fuera === 'izq' ? 'der' : 'izq'} style:left="{fuera === 'izq' ? x + 4 : x + W - 64}px" style:top="{y + 60}px">
      {fuera === 'izq' ? '◀' : ''} {hercios(f)} {fuera === 'der' ? '▶' : ''}
    </span>
  {/if}
  <!-- Anclas: la raya (con su frecuencia en vivo), el eje y la franja. -->
  <span
    class="ancla"
    data-ancla="analizador.raya"
    data-anotacion={hercios(f)}
    style:left="{x + px(f) - 6}px"
    style:top="{y + H - 28 - Math.max(2, A * (EJE - 4)) * 2}px"
    style:width="12px"
    style:height="{Math.max(4, A * (EJE - 4) * 2)}px"
  ></span>
  <span class="ancla" data-ancla="analizador.eje" data-lado="abajo" style:left="{x}px" style:top="{y + H - 28}px" style:width="{W}px" style:height="24px"></span>
  {#if estado.oidoGrave && estado.oidoAgudo}
    <span class="ancla" data-ancla="analizador.franja" style:left="{x + px(estado.oidoGrave)}px" style:top="{y + 20}px" style:width="{px(estado.oidoAgudo) - px(estado.oidoGrave)}px" style:height="40px"></span>
  {/if}
{:else}
  <div class="vidrio" style:left="{x}px" style:top="{y}px"><span class="rotulo">ANALIZADOR</span></div>
{/if}
<button type="button" class="interruptor" data-ancla="analizador.interruptor" aria-label="Interruptor del analizador" aria-pressed={!!estado.analizador} onclick={encender} style:left="{x + 40}px" style:top="{y + 182}px">
  <span class="lucecita ambar" class:encendida={estado.analizador}></span>
</button>

<style>
  .pantalla,
  .vidrio {
    position: absolute;
    width: 624px;
    height: 172px;
  }
  .vidrio {
    background: linear-gradient(160deg, #2a3a44 0%, #1a242c 45%, #22303a 100%);
  }
  canvas {
    width: 624px;
    height: 172px;
    image-rendering: pixelated;
  }
  .rotulo {
    position: absolute;
    left: 10px;
    bottom: 26px;
    font-family: var(--fuente-pixel);
    font-size: 9px;
    color: #8f8ab0;
  }
  .numero {
    position: absolute;
    bottom: 4px;
    transform: translateX(-50%);
    font-size: 13px;
    color: #8f8ab0;
  }
  .numero:first-of-type {
    transform: none;
  }
  .cifra,
  .lectura {
    position: absolute;
    top: 4px;
    transform: translateX(-50%);
    padding: 0 4px;
    white-space: nowrap;
    font-size: 14px;
    font-weight: 700;
    color: #12101f;
    background: #e8e6f5;
  }
  .lectura {
    background: #ff5ca8;
  }
  .marcador {
    position: absolute;
    inset: 0;
    cursor: ew-resize;
    touch-action: none;
  }
  .marcador:focus-visible {
    outline: 3px solid var(--t-ambar-claro);
  }
  .interruptor {
    position: absolute;
    width: 40px;
    height: 24px;
    display: grid;
    place-items: center;
    border: 0;
    background: #3a2a1c;
    box-shadow: 0 0 0 3px #c9a03a;
    cursor: pointer;
  }
  .flechita {
    position: absolute;
    padding: 2px 6px;
    font-size: 14px;
    font-weight: 700;
    color: #12101f;
    background: #ffd23f;
    z-index: 2;
  }
  .ancla {
    position: absolute;
    pointer-events: none;
  }
</style>
