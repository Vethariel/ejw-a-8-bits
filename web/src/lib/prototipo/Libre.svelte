<script lang="ts">
  import { onDestroy } from 'svelte';
  import { audioTaller } from './audio';
  import Estacion from './EstacionLibre.svelte';
  import { ESTACIONES_LIBRES, MESAS_TAPADAS, type EstacionLibre } from './libre';

  // El taller libre (herramientas.md, «Explorar»): cada herramienta ya
  // presentada, con todos sus controles, sin guion. Stereo mira desde su
  // sitio. Las mesas de los módulos que vienen siguen tapadas.
  // Enlace directo para revisar: /?pantalla=libre&estacion=editor.
  const pedida = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('estacion') : null;
  let actual = $state<EstacionLibre>(ESTACIONES_LIBRES.find((e) => e.id === pedida) ?? ESTACIONES_LIBRES[0]);

  function ir(e: EstacionLibre) {
    if (e === actual) return;
    audioTaller.callarParlante();
    audioTaller.clic(true);
    actual = e;
  }

  onDestroy(() => audioTaller.callarParlante());
</script>

<div class="libre">
  {#key actual}
    <Estacion estacion={actual} />
  {/key}

  <nav class="estaciones" aria-label="Herramientas del taller libre">
    <span class="placa rotulo">TALLER LIBRE</span>
    {#each ESTACIONES_LIBRES as e (e.id)}
      <button type="button" class="boton-laton" aria-pressed={actual === e} onclick={() => ir(e)} title={e.detalle}>
        {e.nombre}
      </button>
    {/each}
    {#each MESAS_TAPADAS as m (m.modulo)}
      <span class="tapada" title="Se destapa en el módulo {m.modulo}">
        <span class="tela"></span>
        <span class="mod">M{m.modulo}</span>
        {m.nombre}
      </span>
    {/each}
  </nav>
</div>

<style>
  .libre {
    position: absolute;
    inset: 0;
  }
  .estaciones {
    position: absolute;
    left: 220px;
    right: 40px;
    top: 752px;
    display: flex;
    flex-wrap: wrap;
    gap: 14px 12px;
    align-items: center;
    z-index: 6;
  }
  .rotulo {
    margin-right: 6px;
  }
  .tapada {
    position: relative;
    display: inline-flex;
    gap: 6px;
    align-items: center;
    padding: 6px 10px;
    font-family: var(--fuente-pixel);
    font-size: 9px;
    color: #c4b088;
    background: repeating-linear-gradient(45deg, #5a4a3a 0 6px, #4e4032 6px 12px);
    box-shadow: 0 0 0 2px var(--t-contorno);
    cursor: help;
  }
  .mod {
    color: var(--t-ambar);
  }
</style>
