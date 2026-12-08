<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { audioTaller } from './audio';
  import { contornoTransformado, extension, pipTransformado, VENTANA_PIP, type Transformacion } from './pip';

  // La pantalla del osciloscopio con la plaquita del pip (M0-E09): de −1 a
  // +1 s, con la línea del cero en el centro, la línea que corre mientras
  // suena, la lupa con el principio y el final del pip, y la raya que marca
  // el estudiante (reto de marcar, M0-E09-25).
  let {
    tr,
    lupa,
    marcando,
    marca,
    conMarca,
    onmarca,
    x,
    y,
  }: {
    tr: Transformacion;
    lupa: boolean;
    /** El estudiante está marcando: la raya se arrastra. */
    marcando: boolean;
    /** El instante marcado, en segundos. */
    marca: number;
    /** La raya marcada sigue en la pantalla (M0-E09-30). */
    conMarca: boolean;
    onmarca: (t: number) => void;
    x: number;
    y: number;
  } = $props();

  const PW = 312;
  const PH = 180;
  const ALTO = 50;
  const aX = (t: number) => ((t - VENTANA_PIP.desde) / (VENTANA_PIP.hasta - VENTANA_PIP.desde)) * PW;
  const aT = (px: number) => VENTANA_PIP.desde + (px / PW) * (VENTANA_PIP.hasta - VENTANA_PIP.desde);

  let lienzo: HTMLCanvasElement | undefined = $state();
  let lienzoLupa: HTMLCanvasElement | undefined = $state();
  let corre = $state<number | null>(null);

  function dibujar() {
    const ctx = lienzo?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    ctx.fillStyle = '#3a3560';
    for (let k = 1; k < 10; k++) ctx.fillRect(Math.round((PW * k) / 10), 0, 1, PH);
    for (let k = 1; k < 8; k++) ctx.fillRect(0, Math.round((PH * k) / 8), PW, 1);
    // La línea del cero, en el centro (M0-E06).
    ctx.fillStyle = '#e8e6f5';
    ctx.fillRect(PW / 2 - 1, 0, 2, PH);
    const yc = PH / 2;
    // Cada columna de la pantalla abarca muchas vueltas: se dibuja su contorno
    // relleno, como en un osciloscopio de verdad, con las vueltas por dentro.
    const { desde, hasta } = extension(tr);
    for (let px = 0; px < PW; px++) {
      const t0 = aT(px);
      const t1 = aT(px + 1);
      if (t1 < desde || t0 > hasta) continue;
      let max = 0;
      for (let k = 0; k <= 8; k++) max = Math.max(max, contornoTransformado(t0 + ((t1 - t0) * k) / 8, tr));
      if (max <= 0) continue;
      const h = (max / 0.5) * ALTO;
      ctx.fillStyle = 'rgb(62 224 208 / 0.45)';
      ctx.fillRect(px, yc - h, 1, 2 * h);
      ctx.fillStyle = '#3ee0d0';
      ctx.fillRect(px, Math.round(yc - h), 1, 2);
      ctx.fillRect(px, Math.round(yc + h) - 1, 1, 2);
    }
    if (conMarca || marcando) {
      ctx.fillStyle = '#ffd23f';
      const mx = Math.round(aX(marca));
      for (let yy = 0; yy < PH; yy += 6) ctx.fillRect(mx - 1, yy, 3, 4);
    }
    if (corre !== null) {
      ctx.fillStyle = '#ff5ca8';
      ctx.fillRect(Math.round(aX(corre)) - 1, 0, 2, PH);
    }
  }

  // La lupa: los primeros y los últimos 8 ms del pip, ampliados.
  const LW = 300;
  const LH = 40;
  const TROZO = 0.008;
  function dibujarLupa() {
    const ctx = lienzoLupa?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, LW, LH);
    const { desde, hasta } = extension(tr);
    const mitad = LW / 2 - 4;
    const trozos = [desde, hasta - TROZO];
    trozos.forEach((t0, k) => {
      const x0 = k * (LW / 2 + 4);
      // Cada mitad se escala a su propia altura, para que se vean las vueltas, no lo fuerte.
      let max = 0;
      for (let px = 0; px <= mitad; px++) max = Math.max(max, Math.abs(pipTransformado(t0 + (px / mitad) * TROZO, tr)));
      const escala = max > 0 ? (LH / 2 - 6) / max : 0;
      ctx.strokeStyle = '#3ee0d0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= mitad; px++) {
        const v = pipTransformado(t0 + (px / mitad) * TROZO, tr);
        const yy = LH / 2 - v * escala;
        if (px === 0) ctx.moveTo(x0 + px, yy);
        else ctx.lineTo(x0 + px, yy);
      }
      ctx.stroke();
    });
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(LW / 2 - 1, 0, 2, LH);
  }

  $effect(() => {
    void [tr.mover, tr.apretar, tr.vuelta, marca, conMarca, marcando, corre];
    dibujar();
  });
  $effect(() => {
    void [tr.mover, tr.apretar, tr.vuelta, lupa, lienzoLupa];
    if (lupa) dibujarLupa();
  });

  let raf = 0;
  onMount(() => {
    const leer = () => {
      const p = audioTaller.progresoVentana();
      const t = p === null ? null : VENTANA_PIP.desde + p * (VENTANA_PIP.hasta - VENTANA_PIP.desde);
      if (t !== corre) corre = t;
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => cancelAnimationFrame(raf));

  // La raya del reto de marcar: se arrastra o se mueve con las flechas.
  let arrastrando = false;
  function marcarEn(e: PointerEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const t = aT(((e.clientX - r.left) / r.width) * PW);
    onmarca(Math.round(Math.max(-1, Math.min(1, t)) * 100) / 100);
  }
  function teclas(e: KeyboardEvent) {
    const paso = e.shiftKey ? 0.1 : 0.01;
    if (e.key === 'ArrowRight') onmarca(Math.min(1, Math.round((marca + paso) * 100) / 100));
    else if (e.key === 'ArrowLeft') onmarca(Math.max(-1, Math.round((marca - paso) * 100) / 100));
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  const numero = (v: number) => v.toLocaleString('es-CO', { maximumFractionDigits: 2 });
  const ext = $derived(extension(tr));
</script>

<div class="pantalla fosforo" data-ancla="osciloscopio.instante" style:left="{x}px" style:top="{y}px">
  <canvas bind:this={lienzo} width={PW} height={PH}></canvas>
  <span class="eje izq">−1 s</span>
  <span class="eje cero">0</span>
  <span class="eje der">+1 s</span>
  {#if marcando}
    <div
      class="marcador"
      role="slider"
      tabindex="0"
      aria-label="Instante donde arrancará el pip"
      aria-valuemin={-1}
      aria-valuemax={1}
      aria-valuenow={marca}
      aria-valuetext="{numero(marca)} s"
      onpointerdown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        arrastrando = true;
        marcarEn(e);
      }}
      onpointermove={(e) => arrastrando && marcarEn(e)}
      onpointerup={() => (arrastrando = false)}
      onkeydown={teclas}
    ></div>
    <span class="lectura-marca" style:left="{(aX(marca) / PW) * 624}px">{numero(marca)} s</span>
  {/if}
</div>
<!-- Anclas: el pip entero, la línea del cero y la raya marcada. -->
<span class="ancla" data-ancla="osciloscopio.pip" style:left="{x + (aX(ext.desde) / PW) * 624}px" style:top="{y + 40}px" style:width="{Math.max(8, ((aX(ext.hasta) - aX(ext.desde)) / PW) * 624)}px" style:height="280px"></span>
<span class="ancla" data-ancla="osciloscopio" style:left="{x}px" style:top="{y}px" style:width="624px" style:height="360px"></span>
<span class="ancla" data-ancla="osciloscopio.cero" data-lado="abajo" style:left="{x + 310}px" style:top="{y + 300}px" style:width="4px" style:height="40px"></span>
{#if lupa}
  <div class="lupa" data-ancla="osciloscopio.lupa" data-lado="abajo" style:left="{x + 12}px" style:top="{y + 12}px">
    <canvas bind:this={lienzoLupa} width={LW} height={LH}></canvas>
    <span class="rotulo">principio</span>
    <span class="rotulo">final</span>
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
  .eje {
    position: absolute;
    bottom: 6px;
    font-size: 14px;
    color: #8f8ab0;
  }
  .eje.izq {
    left: 10px;
  }
  .eje.cero {
    left: 318px;
  }
  .eje.der {
    right: 10px;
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
  .lectura-marca {
    position: absolute;
    top: 8px;
    transform: translateX(6px);
    font-size: 15px;
    font-weight: 700;
    color: #ffd23f;
    pointer-events: none;
  }
  .lupa {
    position: absolute;
    width: 300px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    padding: 4px;
    background: #2a1a10;
    box-shadow:
      0 0 0 3px #c9a03a,
      4px 4px 0 3px rgb(0 0 0 / 0.4);
    border-radius: 6px;
    z-index: 2;
  }
  .lupa canvas {
    grid-column: 1 / -1;
    width: 300px;
    height: 40px;
  }
  .rotulo {
    font-size: 12px;
    color: #ffd23f;
    text-align: center;
  }
  .ancla {
    position: absolute;
    pointer-events: none;
  }
</style>
