<script lang="ts">
  // Las marcas del guion como banderitas en una cuerda (M0-E03).
  // Una banderita ya pasada está pintada; se puede volver a cualquiera.
  let {
    marcas,
    actual,
    resaltada = false,
    onir,
  }: {
    marcas: { nombre: string; pasada: boolean }[];
    /** La última banderita alcanzada; −1 antes de la primera. */
    actual: number;
    /** Cuando el guion la muestra (`mostrar: pasos`, M0-E03). */
    resaltada?: boolean;
    onir: (i: number) => void;
  } = $props();

  // La cuerda cuelga en curva entre dos clavos (x 120 a 1480 del escenario).
  const x0 = 120;
  const x1 = 1480;
  const posicion = (i: number, n: number) => x0 + ((x1 - x0) * (i + 1)) / (n + 1);
  const comba = (x: number) => 78 + 14 * Math.sin((Math.PI * (x - x0)) / (x1 - x0));
</script>

<svg class="cuerda" class:resaltada width="1600" height="140" aria-hidden="true">
  <path
    d="M{x0} 78 Q 800 106 {x1} 78"
    fill="none"
    stroke="#2a1a10"
    stroke-width="4"
    shape-rendering="crispEdges"
  />
  <path d="M{x0} 76 Q 800 104 {x1} 76" fill="none" stroke="#c4b088" stroke-width="2" shape-rendering="crispEdges" />
</svg>

<nav class="banderitas" aria-label="Pasos de la escena">
  {#each marcas as m, i (m.nombre)}
    {@const x = posicion(i, marcas.length)}
    <button
      type="button"
      class="banderita"
      class:pasada={m.pasada}
      class:actual={i === actual}
      style:left="{x - 14}px"
      style:top="{comba(x) - 2}px"
      onclick={() => onir(i)}
      title={m.nombre}
      aria-current={i === actual ? 'step' : undefined}
      data-ancla={i === actual ? 'pasos.marca_anterior' : undefined}
      data-lado="abajo"
    >
      <span class="tela"></span>
      <span class="rotulo">{m.nombre}</span>
    </button>
  {/each}
</nav>

<style>
  .cuerda {
    position: absolute;
    left: 0;
    top: 0;
    pointer-events: none;
  }
  .cuerda.resaltada path:last-child {
    stroke: var(--t-ambar-claro);
    filter: drop-shadow(0 0 6px var(--t-ambar));
  }
  .cuerda.resaltada ~ .banderitas .tela::before {
    animation: ondea 0.6s steps(2) infinite;
  }
  @keyframes ondea {
    50% {
      transform: translateY(2px);
    }
  }
  .banderita {
    position: absolute;
    width: 28px;
    height: 34px;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  /* Banderita triangular con contorno: dos triángulos apilados. */
  .tela,
  .tela::before {
    position: absolute;
    clip-path: polygon(0 0, 100% 0, 50% 100%);
  }
  .tela {
    left: 2px;
    top: 0;
    width: 24px;
    height: 28px;
    background: #2a1a10;
  }
  .tela::before {
    content: '';
    left: 4px;
    top: 3px;
    width: 16px;
    height: 18px;
    background: #8a7a5a;
  }
  .pasada .tela::before {
    background: var(--t-cobre);
  }
  .actual .tela::before {
    background: var(--t-ambar);
  }
  .rotulo {
    position: absolute;
    left: 50%;
    top: 34px;
    transform: translateX(-50%);
    white-space: nowrap;
    font-family: var(--fuente-pixel);
    font-size: 9px;
    color: var(--t-papel);
    text-shadow: 2px 2px 0 #1a0f0a;
    opacity: 0;
    padding: 4px 6px;
    background: #1a0f0a;
    transition: opacity 0.1s steps(1);
  }
  .banderita:hover .rotulo,
  .banderita:focus-visible .rotulo {
    opacity: 1;
  }
</style>
