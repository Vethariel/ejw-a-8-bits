<script lang="ts">
  import { OBJETIVOS_M0 } from './objetivos';
  import Parlante from './Parlante.svelte';

  // La primera mesa en M0-E04: el panel del parlante, la etiqueta de los
  // atajos (pegada en M0-E03) y la hoja de objetivos, que se despliega sobre
  // la mesa (M0-E04-04) y luego queda colgada en el borde (M0-E04-10).
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: { hoja: 'nada' | 'desplegada' | 'colgada' } } = $props();

  let abierta = $state(false);
</script>

<div class="parlante">
  <Parlante {onaccion} />
</div>

<div class="atajos papelito" aria-label="Atajos de teclado">
  <span>Intro · seguir</span>
  <span>Espacio · pausa</span>
  <span>R · repetir</span>
  <span>← → · banderitas</span>
  <span>M · silencio</span>
</div>

{#if estado.hoja === 'desplegada' || abierta}
  <div class="hoja papel-laton escalon" class:desplegada={estado.hoja === 'desplegada'} data-ancla="mesa.objetivos" role="dialog" aria-label="Lo que vas a poder hacer">
    <h3>Lo que vas a poder hacer al terminar esta mesa</h3>
    <ol>
      {#each OBJETIVOS_M0 as o, k (o)}
        <li style:animation-delay="{estado.hoja === 'desplegada' ? 400 + k * 700 : 0}ms">{o}</li>
      {/each}
    </ol>
    {#if abierta}
      <button type="button" class="boton-laton" onclick={() => (abierta = false)}>Colgarla otra vez</button>
    {/if}
  </div>
{:else if estado.hoja === 'colgada'}
  <button type="button" class="colgada papelito" data-ancla="mesa.hoja" onclick={() => (abierta = true)}>
    <span class="clavo"></span>
    <strong>Lo que vas a poder hacer</strong>
    <span>Hoja de taller · 6 puntos</span>
  </button>
{/if}

<style>
  .parlante {
    position: absolute;
    left: 1244px;
    top: 296px;
    width: 264px;
  }
  .atajos {
    position: absolute;
    left: 452px;
    top: 612px;
    width: 136px;
    padding: 6px 8px;
    display: grid;
    gap: 1px;
    font-size: 12px;
    font-weight: 700;
    transform: rotate(-3deg);
  }
  .hoja {
    position: absolute;
    left: 250px;
    top: 120px;
    width: 940px;
    padding: 36px 44px 28px;
    font-size: 20px;
    z-index: 5;
  }
  .hoja.desplegada {
    animation: desplegar 0.4s steps(4);
  }
  @keyframes desplegar {
    from {
      clip-path: inset(0 0 100% 0);
    }
  }
  h3 {
    margin: 0 0 14px;
    font-family: var(--fuente-pixel);
    font-size: 14px;
    font-weight: 400;
  }
  ol {
    margin: 0 0 8px;
    padding-left: 28px;
    display: grid;
    gap: 7px;
  }
  .desplegada li {
    opacity: 0;
    animation: aparecer 0.3s steps(3) forwards;
  }
  @keyframes aparecer {
    to {
      opacity: 1;
    }
  }
  .colgada {
    position: absolute;
    left: 196px;
    top: 640px;
    width: 236px;
    padding: 18px 14px 12px;
    border: 0;
    display: grid;
    gap: 6px;
    text-align: left;
    font: inherit;
    font-size: 15px;
    cursor: pointer;
    transform: rotate(-1.5deg);
    animation: colgar 0.4s steps(4);
  }
  @keyframes colgar {
    from {
      transform: translateY(-120px) rotate(-8deg) scale(1.4);
      opacity: 0;
    }
  }
  .colgada strong {
    font-family: var(--fuente-pixel);
    font-size: 10px;
    line-height: 1.5;
  }
  .clavo {
    position: absolute;
    left: 50%;
    top: 4px;
    width: 8px;
    height: 8px;
    background: var(--t-laton);
    box-shadow: 0 0 0 2px #2a1a10;
  }
</style>
