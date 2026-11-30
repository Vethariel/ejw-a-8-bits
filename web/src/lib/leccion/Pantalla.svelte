<script lang="ts">
  import type { Snippet } from 'svelte';
  import { dev } from '$app/env';
  import { obtenerPaso, obtenerRecorrido } from './recorrido.svelte';

  /** Una pantalla de texto dentro de un paso. Debe caber sin desplazamiento. */
  let { children }: { children: Snippet } = $props();

  const recorrido = obtenerRecorrido();
  const paso = obtenerPaso();
  if (!recorrido || paso === undefined) throw new Error('<Pantalla> debe estar dentro de <Paso>');
  const indice = recorrido.registrarPantalla(paso);

  const activa = $derived(recorrido.actual.paso === paso && recorrido.actual.pantalla === indice);
  let elemento: HTMLElement | undefined = $state();

  // En desarrollo, avisar si el contenido no cabe en la pantalla.
  $effect(() => {
    if (!dev || !activa || !elemento) return;
    const el = elemento;
    requestAnimationFrame(() => {
      const exceso = el.scrollHeight - el.clientHeight;
      if (exceso > 1) {
        console.warn(
          `[lección] paso ${paso + 1}, pantalla ${indice + 1}: el contenido desborda ${exceso} px. ` +
            'Divídelo en otra <Pantalla>.',
        );
      }
    });
  });
</script>

<div class="pantalla" hidden={!activa} bind:this={elemento} tabindex="-1">
  {@render children()}
</div>

<style>
  .pantalla {
    min-height: 0;
    /* Respaldo: si el contenido no cabe, se desplaza dentro de su columna. */
    overflow-y: auto;
    outline: none;
    animation: aparecer 0.2s steps(4);
  }
  @keyframes aparecer {
    from {
      opacity: 0;
      transform: translateX(8px);
    }
  }
</style>
