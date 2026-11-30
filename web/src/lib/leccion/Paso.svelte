<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fijarPaso, obtenerRecorrido } from './recorrido.svelte';

  interface Props {
    /** Aparece en la barra de pasos de la lección. */
    titulo: string;
    /** El experimento del paso: queda fijo a la derecha mientras se recorren sus pantallas. */
    experimento?: Snippet;
    /** Las pantallas del paso (<Pantalla>). */
    children: Snippet;
  }

  let { titulo, experimento, children }: Props = $props();

  const recorrido = obtenerRecorrido();
  if (!recorrido) throw new Error('<Paso> debe estar dentro de <Leccion>');
  // svelte-ignore state_referenced_locally
  const indice = recorrido.registrarPaso(titulo);
  fijarPaso(indice);

  const activo = $derived(recorrido.actual.paso === indice);
</script>

<section class="paso" class:con-experimento={!!experimento} hidden={!activo} data-paso={indice + 1}>
  <div class="texto">
    <h2>{titulo}</h2>
    {@render children()}
  </div>
  {#if experimento && activo}
    <div class="experimento">{@render experimento()}</div>
  {/if}
</section>

<style>
  .paso {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    column-gap: 28px;
    height: 100%;
  }
  .paso.con-experimento {
    /* El experimento crece con el espacio disponible, sin pasar de 1100 px. */
    grid-template-columns: minmax(0, 1fr) clamp(760px, 48%, 1100px);
  }
  .texto {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    min-height: 0;
  }
  .experimento {
    grid-row: 1 / 3;
    grid-column: 2;
    min-height: 0;
  }
  .paso.con-experimento .texto {
    grid-row: 1 / 3;
  }
</style>
