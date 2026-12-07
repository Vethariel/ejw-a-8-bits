<script lang="ts">
  import type { EstadoMesas } from './taller';

  // La etiqueta de los atajos, pegada en el borde de la primera mesa (M0-E03-26).
  let { estado }: { onaccion: (ancla: string) => void; estado: EstadoMesas } = $props();
</script>

{#if estado.atajos}
  <div class="atajos papelito" data-ancla="mesa.atajos" aria-label="Atajos de teclado">
    <span>Intro · seguir</span>
    <span>Espacio · pausa</span>
    <span>R · repetir</span>
    <span>← → · banderitas</span>
    <span>M · silencio</span>
  </div>
{/if}

<style>
  .atajos {
    position: absolute;
    left: 150px;
    top: 552px;
    width: 140px;
    padding: 6px 8px;
    display: grid;
    gap: 1px;
    font-size: 12px;
    font-weight: 700;
    transform: rotate(-3deg);
    animation: pegar 0.3s steps(3);
  }
  @keyframes pegar {
    from {
      transform: rotate(-12deg) translateY(-20px);
      opacity: 0;
    }
  }
</style>
