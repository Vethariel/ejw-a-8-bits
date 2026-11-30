<script lang="ts">
  import { resolve } from '$app/paths';
  import { fragmento, ultimaPosicion } from '../estado/posicion';

  interface Props {
    /** Adónde ir si es la primera visita. */
    primerModulo: { id: string; titulo: string };
  }
  let { primerModulo }: Props = $props();
</script>

{#if $ultimaPosicion}
  <a class="continuar" href={resolve('/modulos/[id]', { id: $ultimaPosicion.modulo }) + fragmento($ultimaPosicion)}>
    <span class="accion">Continuar »</span>
    <span class="donde">
      Módulo {$ultimaPosicion.numero} · {$ultimaPosicion.titulo} — {$ultimaPosicion.tituloPaso}
    </span>
  </a>
{:else}
  <a class="continuar" href={resolve('/modulos/[id]', { id: primerModulo.id })}>
    <span class="accion">Empezar »</span>
    <span class="donde">{primerModulo.titulo}</span>
  </a>
{/if}

<style>
  .continuar {
    display: inline-grid;
    gap: 0.2rem;
    padding: 0.7rem 1.1rem;
    background: var(--acento-1);
    color: var(--fondo);
    text-decoration: none;
    box-shadow: 4px 4px 0 var(--sombra);
  }
  .continuar:active {
    transform: translate(2px, 2px);
    box-shadow: 2px 2px 0 var(--sombra);
  }
  .accion {
    font-family: var(--fuente-pixel);
    font-size: 0.7rem;
  }
  .donde {
    font-weight: 700;
  }
</style>
