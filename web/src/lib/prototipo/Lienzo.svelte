<script lang="ts">
  import { onMount } from 'svelte';
  import { ALTO_PX, ANCHO_PX, Pincel } from './pixel';

  // Lienzo del taller: 400 × 225 píxeles ampliados ×4, sin suavizado.
  // Se redibuja en cada cuadro porque Stereo parpadea y habla por la rejilla.
  let { dibujar }: { dibujar: (p: Pincel, t: number) => void } = $props();

  let lienzo: HTMLCanvasElement;

  onMount(() => {
    const ctx = lienzo.getContext('2d');
    if (!ctx) return;
    const p = new Pincel(ctx);
    let id = 0;
    const cuadro = (t: number) => {
      ctx.clearRect(0, 0, ANCHO_PX, ALTO_PX);
      dibujar(p, t);
      id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  });
</script>

<canvas bind:this={lienzo} width={ANCHO_PX} height={ALTO_PX} aria-hidden="true"></canvas>

<style>
  canvas {
    position: absolute;
    inset: 0;
    width: 1600px;
    height: 900px;
    image-rendering: pixelated;
  }
</style>
