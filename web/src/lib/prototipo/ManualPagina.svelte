<script lang="ts">
  import katex from 'katex';
  import { onMount } from 'svelte';
  import type { PaginaManual } from './manual';
  import { Pincel, TALLER as T } from './pixel';

  // Una página del manual, abierta sobre la mesa: papel con la esquina
  // doblada (si Stereo la dobló), la idea, la fórmula, el dibujo y la cita
  // impresa. Cada parte es un ancla para las anotaciones del guion.
  let { pagina, doblada = true, oncerrar }: { pagina: PaginaManual; doblada?: boolean; oncerrar?: () => void } = $props();

  let dibujo: HTMLCanvasElement | undefined = $state();
  onMount(() => {
    const ctx = dibujo?.getContext('2d');
    if (!ctx) return;
    const p = new Pincel(ctx);
    // Una oreja junto a una escalera de barritas, cada una más alta que la anterior.
    p.disco(16, 22, 13, T.tinta);
    p.disco(16, 22, 11, T.papel);
    p.disco(17, 22, 7, T.tinta);
    p.disco(17, 22, 5, T.papel);
    p.rect(14, 30, 4, 6, T.tinta);
    for (let k = 0; k < 5; k++) {
      const alto = 6 + k * 6;
      p.rect(38 + k * 9, 40 - alto, 6, alto, k === 4 ? T.sello : T.tinta);
    }
  });
</script>

<div class="pagina" class:doblada role="dialog" aria-label={pagina.titulo}>
  <h3>{pagina.titulo}</h3>
  <div class="formula" data-ancla="manual.pagina.formula" data-lado="der">{@html katex.renderToString(pagina.formula, { throwOnError: false })}</div>
  <p class="cuenta" data-ancla="manual.pagina.recuadro" data-lado="der">{pagina.ideas[0]}</p>
  <div class="abajo">
    <canvas bind:this={dibujo} width="88" height="44" data-ancla="manual.pagina.dibujo" data-lado="der"></canvas>
    <ul data-ancla="manual.pagina.nota" data-lado="der">
      {#each pagina.ideas.slice(1) as idea (idea)}
        <li>{idea}</li>
      {/each}
    </ul>
  </div>
  <p class="cita">Para seguir leyendo: {pagina.cita}</p>
  {#if oncerrar}
    <button type="button" class="boton-laton cerrar" onclick={oncerrar}>Cerrar</button>
  {/if}
</div>

<style>
  .pagina {
    position: absolute;
    left: 240px;
    top: 118px;
    width: 760px;
    padding: 30px 40px 22px;
    background: #efe2bd;
    color: var(--t-tinta);
    box-shadow:
      0 0 0 4px #2a1a10,
      inset 0 0 0 2px #c4b088,
      10px 12px 0 4px rgb(0 0 0 / 0.35);
    z-index: 5;
    animation: abrir 0.35s steps(4);
  }
  @keyframes abrir {
    from {
      clip-path: inset(0 100% 0 0);
    }
  }
  /* La esquina doblada por Stereo, arriba a la derecha. */
  .doblada::after {
    content: '';
    position: absolute;
    right: 0;
    top: 0;
    width: 44px;
    height: 44px;
    background: linear-gradient(225deg, #2a1a10 50%, #c4b088 50%);
  }
  h3 {
    margin: 0 0 16px;
    font-family: var(--fuente-pixel);
    font-size: 15px;
    font-weight: 400;
  }
  .formula {
    display: inline-block;
    font-size: 26px;
    margin-bottom: 10px;
  }
  .cuenta {
    display: inline-block;
    margin: 0 0 14px;
    padding: 6px 12px;
    font-size: 21px;
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--t-tinta);
  }
  .abajo {
    display: flex;
    gap: 22px;
    align-items: center;
  }
  canvas {
    width: 176px;
    height: 88px;
    image-rendering: pixelated;
  }
  ul {
    margin: 0;
    padding-left: 20px;
    font-size: 19px;
    display: grid;
    gap: 6px;
  }
  .cita {
    margin: 16px 0 0;
    font-size: 15px;
    font-style: italic;
    color: #5a4e44;
  }
  .cerrar {
    position: absolute;
    right: 24px;
    bottom: 18px;
  }
</style>
