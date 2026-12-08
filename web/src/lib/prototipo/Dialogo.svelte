<script lang="ts">
  // Cuadro de diálogo de Stereo: papel en un marco de latón, fuera de las
  // pantallas de los instrumentos. Un cuadro por línea del guion; el texto
  // siempre está, con voz o sin ella (diseno.md, «Stereo en pantalla»).
  let {
    texto,
    esperando,
    hablando,
    pausado,
    voz,
    sinVoz = false,
    botones = [],
    onboton,
    saltar = false,
    onsaltar,
    onavanzar,
    onvoz,
    x = 600,
    y = 736,
    ancho = 984,
  }: {
    texto: string;
    esperando: boolean;
    hablando: boolean;
    pausado: boolean;
    voz: boolean;
    sinVoz?: boolean;
    /** Botones de un `esperar:` con rótulo («listo»). */
    botones?: string[];
    onboton?: (rotulo: string) => void;
    /** Un reto de entorno se puede dejar sin probar. */
    saltar?: boolean;
    onsaltar?: () => void;
    onavanzar: () => void;
    onvoz: () => void;
    x?: number;
    y?: number;
    ancho?: number;
  } = $props();
</script>

{#if texto || botones.length}
  <div class="dialogo papel-laton escalon" style:left="{x}px" style:top="{y}px" style:width="{ancho}px">
    <span class="nombre placa">STEREO</span>
    <button type="button" class="texto" onclick={onavanzar} aria-label="Seguir (Intro)">
      <span>{texto}</span>
    </button>
    <div class="pie">
      {#if pausado}
        <span class="estado">En pausa · Espacio para seguir</span>
      {:else if hablando}
        <span class="estado">habla…</span>
      {/if}
      {#if saltar}
        <button type="button" class="saltar" onclick={onsaltar}>Seguir sin probarlo</button>
      {/if}
      {#each botones as b (b)}
        <button type="button" class="boton-laton respuesta" onclick={() => onboton?.(b)} disabled={pausado}>{b.charAt(0).toUpperCase() + b.slice(1)}</button>
      {/each}
      <button type="button" class="voz" onclick={onvoz} aria-pressed={voz} disabled={sinVoz} title={sinVoz ? 'Esta escena todavía no tiene voz generada' : 'Voz de Stereo'}>
        {sinVoz ? 'Sin voz' : voz ? 'Voz: sí' : 'Voz: no'}
      </button>
      <span class="seguir" class:visible={esperando && !pausado} aria-hidden="true">▼</span>
    </div>
  </div>
{/if}

<style>
  .dialogo {
    position: absolute;
    height: 148px;
    padding: 26px 28px 14px;
    display: grid;
    grid-template-rows: 1fr auto;
  }
  .nombre {
    position: absolute;
    left: 28px;
    top: -2px;
  }
  .texto {
    all: unset;
    cursor: pointer;
    font-size: 23px;
    line-height: 1.42;
    padding-top: 6px;
  }
  .pie {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 16px;
    font-size: 14px;
  }
  .estado {
    margin-right: auto;
    opacity: 0.7;
  }
  .saltar {
    border: 0;
    padding: 4px 8px;
    background: none;
    color: var(--t-tinta);
    font: inherit;
    font-size: 14px;
    text-decoration: underline;
    text-underline-offset: 3px;
    opacity: 0.75;
    cursor: pointer;
  }
  .saltar:hover {
    opacity: 1;
  }
  .respuesta {
    font-size: 11px;
  }
  .voz {
    border: 0;
    padding: 4px 8px;
    background: var(--t-papel-sombra);
    color: var(--t-tinta);
    font-family: var(--fuente-pixel);
    font-size: 9px;
    cursor: pointer;
  }
  .voz:disabled {
    cursor: default;
    opacity: 0.6;
  }
  .seguir {
    font-size: 16px;
    color: var(--t-laton-oscuro);
    visibility: hidden;
    animation: latido 0.9s steps(2) infinite;
  }
  .seguir.visible {
    visibility: visible;
  }
  @keyframes latido {
    50% {
      transform: translateY(3px);
    }
  }
</style>
