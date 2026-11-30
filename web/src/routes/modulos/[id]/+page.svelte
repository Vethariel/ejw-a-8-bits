<script lang="ts">
  import EnConstruccion from '#lib/leccion/EnConstruccion.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>{data.modulo.titulo} · e^jω a 8 bits</title>
  <meta name="description" content={data.modulo.resumen} />
</svelte:head>

<!-- {#key}: al pasar de un módulo a otro, la lección se monta desde cero. -->
{#key data.modulo.id}
  {#if data.Leccion}
    <data.Leccion />
  {:else}
    <EnConstruccion modulo={data.modulo} />
  {/if}
{/key}
