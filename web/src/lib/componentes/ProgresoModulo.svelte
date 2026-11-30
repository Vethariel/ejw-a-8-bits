<script lang="ts">
  import { respuestas } from '../estado/progreso';

  interface Props {
    ids: string[];
    compacto?: boolean;
  }
  let { ids, compacto = false }: Props = $props();

  const hechos = $derived(ids.filter((id) => $respuestas[id]).length);
</script>

{#if ids.length > 0}
  <span
    class="progreso"
    class:compacto
    role="img"
    aria-label="{hechos} de {ids.length} retos respondidos"
    title="{hechos} de {ids.length} retos respondidos"
  >
    <span class="bloques" aria-hidden="true">
      {#each ids as id}<span class="bloque" class:lleno={$respuestas[id]}></span>{/each}
    </span>
    {#if !compacto}<span class="cuenta">{hechos}/{ids.length}</span>{/if}
  </span>
{/if}

<style>
  .progreso { display: inline-flex; align-items: center; gap: 0.4rem; }
  .bloques { display: inline-flex; gap: 2px; }
  .bloque { width: 8px; height: 8px; background: var(--rejilla); }
  .compacto .bloque { width: 6px; height: 6px; }
  .bloque.lleno { background: var(--acento-4); }
  .cuenta { font-family: var(--fuente-pixel); font-size: 0.55rem; color: var(--tenue); }
</style>
