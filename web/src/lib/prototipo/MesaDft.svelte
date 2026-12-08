<script lang="ts">
  import { audioTaller } from './audio';
  import DftBins from './DftBins.svelte';
  import DftEspectrograma from './DftEspectrograma.svelte';
  import DftPulso from './DftPulso.svelte';
  import Parlante from './Parlante.svelte';
  import type { EstadoDft } from './taller';
  import './mesa-ancha.css';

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

<div class="mesa-ancha">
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

</style>
