<script lang="ts">
  import { audioTaller } from './audio';
  import DftBins from './DftBins.svelte';
  import DftEspectrograma from './DftEspectrograma.svelte';
  import DftPulso from './DftPulso.svelte';
  import Parlante from './Parlante.svelte';
  import type { EstadoDft } from './taller';

  // La cuarta mesa (herramientas.md, «Módulo 3 — Mesa de la DFT y
  // espectrograma»): tres vistas en la misma pantalla. El pulso y su sinc (de
  // la serie a la transformada), los bins de la DFT con su fuga, y el
  // espectrograma en vivo de la canción, el generador o el micrófono.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoDft } = $props();

  const VISTAS: { id: EstadoDft['modo']; nombre: string }[] = [
    { id: 'pulso', nombre: 'PULSO Y SINC' },
    { id: 'bins', nombre: 'BINS DE LA DFT' },
    { id: 'espectrograma', nombre: 'ESPECTROGRAMA' },
  ];
  function ver(m: EstadoDft['modo']) {
    if (m === estado.modo) return;
    audioTaller.callarParlante();
    audioTaller.clic(true);
    estado.modo = m;
    onaccion(`dft.${m}`);
  }
</script>

<div class="mesa-dft">
  <div class="vistas" role="tablist" aria-label="Vistas de la mesa">
    {#each VISTAS as v (v.id)}
      <button type="button" role="tab" class="vista" data-ancla="dft.{v.id}" aria-selected={estado.modo === v.id} onclick={() => ver(v.id)}>{v.nombre}</button>
    {/each}
  </div>

  {#key estado.modo}
    {#if estado.modo === 'pulso'}
      <DftPulso {estado} {onaccion} />
    {:else if estado.modo === 'bins'}
      <DftBins {estado} {onaccion} />
    {:else}
      <DftEspectrograma {estado} {onaccion} />
    {/if}
  {/key}

  <div class="parlante">
    <Parlante {onaccion} />
  </div>
</div>

<style>
  .vistas {
    position: absolute;
    left: 220px;
    top: 58px;
    display: flex;
    gap: 10px;
  }
  .vista {
    padding: 5px 10px;
    border: 0;
    background: #3a2a1c;
    color: #e8d9b0;
    font-family: var(--fuente-pixel);
    font-size: 9px;
    cursor: pointer;
    box-shadow: 0 0 0 2px var(--t-contorno);
  }
  .vista[aria-selected='true'] {
    background: #12101f;
    color: #3ee0d0;
    box-shadow:
      0 0 0 2px #3ee0d0,
      0 0 8px #3ee0d0;
  }
  .parlante {
    position: absolute;
    left: 1250px;
    top: 296px;
    width: 264px;
  }

  /* Lo que comparten las tres vistas: dónde va cada cosa en la mesa. */
  .mesa-dft :global(.dft-arriba) {
    position: absolute;
    left: 220px;
    top: 92px;
    width: 768px;
    height: 196px;
  }
  .mesa-dft :global(.dft-abajo) {
    position: absolute;
    left: 220px;
    top: 300px;
    width: 768px;
    height: 280px;
  }
  .mesa-dft :global(.dft-todo) {
    position: absolute;
    left: 220px;
    top: 92px;
    width: 768px;
    height: 488px;
  }
  .mesa-dft :global(.dft-arriba canvas),
  .mesa-dft :global(.dft-abajo canvas),
  .mesa-dft :global(.dft-todo canvas) {
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
  .mesa-dft :global(.dft-barra) {
    position: absolute;
    left: 216px;
    top: 290px;
    width: 776px;
    height: 8px;
    background: #c9a03a;
    box-shadow: inset 0 2px 0 #f0d27a;
  }
  .mesa-dft :global(.dft-rotulo) {
    position: absolute;
    font-size: 12px;
    color: #8f8ab0;
    white-space: nowrap;
  }
  .mesa-dft :global(.dft-tablero) {
    position: absolute;
    left: 1036px;
    top: 72px;
    width: 168px;
    display: grid;
    gap: 12px;
    justify-items: center;
  }
  .mesa-dft :global(.dft-par) {
    display: flex;
    width: 176px;
    justify-content: space-between;
  }
  .mesa-dft :global(.dft-pizarra) {
    position: absolute;
    left: 1248px;
    top: 134px;
    width: 268px;
    height: 132px;
    display: grid;
    align-content: start;
    gap: 4px;
    overflow: hidden;
    font-size: 12px;
    color: #eef0e6;
  }
  .mesa-dft :global(.dft-pizarra .linea) {
    display: block;
    white-space: nowrap;
  }
  .mesa-dft :global(.dft-boton) {
    width: 168px;
    justify-content: center;
    font-size: 9px;
  }
  .mesa-dft :global(.dft-exacto) {
    display: block;
    width: 72px;
    margin: 4px auto 0;
    padding: 1px 4px;
    border: 0;
    background: #12101f;
    color: #3ee0d0;
    font: 13px var(--fuente-texto);
    text-align: center;
    box-shadow: 0 0 0 2px var(--t-contorno);
  }
  .mesa-dft :global(.dft-palanca) {
    display: grid;
    justify-items: center;
    gap: 6px;
    width: 84px;
  }
  .mesa-dft :global(.dft-palanca .etiqueta) {
    margin-top: 4px;
    font-family: var(--fuente-pixel);
    font-size: 8px;
    color: var(--t-contorno);
  }
  .mesa-dft :global(.dft-palanca .lectura) {
    margin-top: -4px;
    font-size: 14px;
    font-weight: 700;
    color: var(--t-contorno);
    white-space: nowrap;
  }
  .mesa-dft :global(.palanca) {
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
  .mesa-dft :global(.palanca span) {
    position: absolute;
    left: 8px;
    top: 6px;
    width: 16px;
    height: 20px;
    background: #e8c860;
    box-shadow: inset -3px -3px 0 #a07a2a;
    transition: top 0.08s steps(2);
  }
  .mesa-dft :global(.palanca.abajo span) {
    top: 30px;
  }
  .mesa-dft :global(.dft-fuentes) {
    display: grid;
    gap: 8px;
    width: 168px;
  }
  .mesa-dft :global(.dft-fuente) {
    padding: 6px 8px;
    border: 0;
    background: #3a2a1c;
    color: #e8d9b0;
    font-family: var(--fuente-pixel);
    font-size: 8px;
    cursor: pointer;
    box-shadow: 0 0 0 2px var(--t-contorno);
  }
  .mesa-dft :global(.dft-fuente[aria-checked='true']) {
    background: #12101f;
    color: #3ee0d0;
    box-shadow:
      0 0 0 2px #3ee0d0,
      0 0 8px #3ee0d0;
  }
  .mesa-dft :global(.dft-aviso) {
    margin: 0;
    width: 168px;
    font-size: 13px;
    font-weight: 700;
    color: var(--t-contorno);
  }
</style>
