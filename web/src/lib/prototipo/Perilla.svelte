<script lang="ts">
  import { Pincel, TALLER as T } from './pixel';

  // Perilla de latón en pixel art (16 × 16 px ampliados ×4). Se gira
  // arrastrando arriba o abajo, con la rueda o con las flechas del teclado.
  // Un papelito la tapa mientras el guion no la presenta (M0-E05).
  let {
    valor = $bindable(0),
    etiqueta,
    lectura,
    tapada = false,
    paso = 0.01,
    oncambio,
    ondestapar,
  }: {
    valor?: number;
    etiqueta: string;
    lectura: string;
    tapada?: boolean;
    /** Cuánto gira cada flecha del teclado (fracción del recorrido); Mayúsculas, diez veces más. */
    paso?: number;
    oncambio?: (v: number) => void;
    /** Si se puede quitar el papelito con un clic (M0-E06-05). */
    ondestapar?: () => void;
  } = $props();

  let lienzo: HTMLCanvasElement | undefined = $state();

  $effect(() => {
    const ctx = lienzo?.getContext('2d');
    if (!ctx) return;
    const p = new Pincel(ctx);
    ctx.clearRect(0, 0, 16, 16);
    // Marcas de mínimo y máximo.
    p.px(2, 14, T.latonClaro);
    p.px(13, 14, T.latonClaro);
    p.disco(8, 8, 7, T.contorno);
    p.disco(8, 8, 6, T.latonOscuro);
    p.disco(7, 7, 5, T.laton);
    p.trama(4, 3, 4, 2, T.latonClaro);
    p.disco(8, 8, 1, T.latonOscuro);
    const a = (-135 + 270 * valor) * (Math.PI / 180);
    p.linea(8 + Math.sin(a) * 2, 8 - Math.cos(a) * 2, 8 + Math.sin(a) * 5, 8 - Math.cos(a) * 5, T.contorno);
  });

  const fijar = (v: number) => {
    valor = Math.min(1, Math.max(0, v));
    oncambio?.(valor);
  };

  let inicio: { y: number; v: number } | null = null;

  function abajo(e: PointerEvent) {
    if (tapada) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    inicio = { y: e.clientY, v: valor };
  }
  function mover(e: PointerEvent) {
    if (inicio) fijar(inicio.v + (inicio.y - e.clientY) / 240);
  }
  function teclado(e: KeyboardEvent) {
    if (tapada) return;
    const d = e.shiftKey ? paso * 10 : paso;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') fijar(valor + d);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') fijar(valor - d);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
</script>

<div class="perilla">
  <div
    class="cuerpo"
    role="slider"
    tabindex={tapada ? -1 : 0}
    aria-label={etiqueta}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(valor * 100)}
    aria-valuetext={tapada ? 'tapada con un papelito' : lectura}
    aria-disabled={tapada}
    onpointerdown={abajo}
    onpointermove={mover}
    onpointerup={() => (inicio = null)}
    onwheel={(e) => {
      if (tapada) return;
      e.preventDefault();
      fijar(valor - Math.sign(e.deltaY) * 0.02);
    }}
    onkeydown={teclado}
  >
    <canvas bind:this={lienzo} width="16" height="16"></canvas>
    {#if tapada}
      {#if ondestapar}
        <button type="button" class="papelito tapa" onclick={ondestapar} aria-label="Quitar el papelito">?</button>
      {:else}
        <span class="papelito tapa" title="Tapada con un papelito: todavía no se presenta">?</span>
      {/if}
    {/if}
  </div>
  <span class="etiqueta">{etiqueta}</span>
  <span class="lectura">{tapada ? '—' : lectura}</span>
</div>

<style>
  .perilla {
    display: grid;
    justify-items: center;
    gap: 4px;
    width: 84px;
  }
  .cuerpo {
    position: relative;
    width: 64px;
    height: 64px;
    cursor: ns-resize;
    touch-action: none;
  }
  .cuerpo[aria-disabled='true'] {
    cursor: not-allowed;
  }
  .cuerpo:focus-visible {
    outline: 3px solid var(--t-ambar-claro);
    outline-offset: 2px;
  }
  canvas {
    width: 64px;
    height: 64px;
    image-rendering: pixelated;
  }
  .tapa {
    border: 0;
    cursor: pointer;
    position: absolute;
    left: 4px;
    top: 14px;
    width: 56px;
    height: 36px;
    display: grid;
    place-items: center;
    transform: rotate(-7deg);
    font-family: var(--fuente-pixel);
    font-size: 14px;
  }
  .etiqueta {
    font-family: var(--fuente-pixel);
    font-size: 8px;
    color: var(--t-contorno);
  }
  .lectura {
    font-size: 15px;
    font-weight: 700;
    color: var(--t-contorno);
  }
</style>
