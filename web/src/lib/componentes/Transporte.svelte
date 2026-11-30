<script lang="ts">
  import { silenciado, sonando, volumen } from '../estado/audio';
  import { miSenal, type NotaFasor } from '../estado/senal';
  import { detenerTodo, liberarSalida, tomarSalida } from '../audio/contexto';
  import { FuenteFasores } from '../audio/fasores-nodo';
  import { frecuenciaDeNota, nombreDeNota } from '../dsp/notas';
  import { amplitudMaxima, type Fasor } from '../dsp/fasores';

  /**
   * Panel de audio: vive en la barra lateral del aplicativo y sobrevive a la
   * navegación. «Mi señal» puede seguir sonando mientras se cambia de módulo.
   */
  let { onatajos }: { onatajos: () => void } = $props();
  const ETIQUETA = 'Mi señal';
  let fuente: FuenteFasores | null = null;

  const aFasores = (notas: readonly NotaFasor[]): Fasor[] =>
    notas.map((n) => ({
      frecuencia: frecuenciaDeNota(n.nota),
      amplitud: n.amplitud,
      fase: (n.faseGrados * Math.PI) / 180,
    }));

  function configurar(notas: readonly NotaFasor[]) {
    const f = aFasores(notas);
    fuente?.configurar(f, 1 / Math.max(1, amplitudMaxima(f)));
  }

  const suenaMiSenal = $derived($sonando?.detener === detenerSenal);

  async function alternarSenal() {
    if (suenaMiSenal) {
      detenerSenal();
      return;
    }
    const notas = miSenal.get();
    if (!notas) return;
    tomarSalida(ETIQUETA, detenerSenal);
    const nueva = await FuenteFasores.crear();
    if (sonando.get()?.detener !== detenerSenal) {
      nueva.detener();
      return;
    }
    fuente = nueva;
    configurar(notas);
  }

  function detenerSenal() {
    fuente?.detener();
    fuente = null;
    liberarSalida(detenerSenal);
  }

  $effect(() => {
    // Si se guarda una señal nueva mientras suena, se oye la nueva.
    const notas = $miSenal;
    if (fuente && notas) configurar(notas);
    if (fuente && !notas) detenerSenal();
  });

</script>

<div class="transporte" role="region" aria-label="Audio">
  <div class="fila estado" aria-live="polite">
    {#if $sonando}
      <span class="ecualizador" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="etiqueta" title={$sonando.etiqueta}>{$sonando.etiqueta}</span>
      <button type="button" class="detener" onclick={detenerTodo} title="Detener (Espacio)">■<span class="sr-only">Detener</span></button>
    {:else}
      <span class="ecualizador quieto" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="etiqueta silencio">Nada suena</span>
    {/if}
  </div>

  <div class="fila senal">
    <span class="texto">
      <span class="titulo">Mi señal</span>
      {#if $miSenal}
        <span class="notas">{$miSenal.map((n) => nombreDeNota(n.nota)).join(' · ')}</span>
      {:else}
        <span class="vacia">aún no la guardas</span>
      {/if}
    </span>
    {#if $miSenal}
      <button
        type="button"
        class="secundario"
        onclick={alternarSenal}
        aria-pressed={suenaMiSenal}
        title={suenaMiSenal ? 'Detener mi señal' : 'Escuchar mi señal'}
      >
        {suenaMiSenal ? '■' : '▶'}<span class="sr-only">{suenaMiSenal ? 'Detener mi señal' : 'Escuchar mi señal'}</span>
      </button>
    {/if}
  </div>

  <div class="fila volumen">
    <button
      type="button"
      class="secundario"
      onclick={() => silenciado.set(!$silenciado)}
      aria-pressed={$silenciado}
      title={$silenciado ? 'Activar sonido' : 'Silenciar'}
    >
      {$silenciado ? 'Mudo' : 'Vol'}
    </button>
    <input
      type="range"
      min="0"
      max="1"
      step="0.05"
      value={$volumen}
      oninput={(e) => volumen.set(Number(e.currentTarget.value))}
      aria-label="Volumen general"
      disabled={$silenciado}
    />
    <button type="button" class="secundario atajos" onclick={onatajos} title="Atajos de teclado (?)">?</button>
  </div>
</div>

<style>
  .transporte {
    display: grid;
    gap: 0.6rem;
    padding: 0.75rem;
    border-top: 2px solid var(--rejilla);
    font-size: 0.85rem;
  }
  .fila {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }
  button {
    flex: none;
    padding: 0.15rem 0.5rem;
    font-size: 0.8rem;
    box-shadow: 2px 2px 0 var(--sombra);
  }
  .etiqueta {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .silencio,
  .vacia {
    color: var(--tenue);
  }
  .detener {
    border-color: var(--acento-1);
  }
  .texto {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .titulo {
    font-family: var(--fuente-pixel);
    font-size: 0.5rem;
    color: var(--acento-3);
    text-transform: uppercase;
  }
  .notas {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .volumen input {
    flex: 1;
    min-width: 0;
  }
  .ecualizador {
    flex: none;
    display: inline-flex;
    align-items: flex-end;
    gap: 2px;
    height: 14px;
  }
  .ecualizador i {
    width: 4px;
    background: var(--acento-1);
    animation: barra 0.8s steps(4) infinite alternate;
  }
  .ecualizador i:nth-child(2) { animation-delay: -0.3s; }
  .ecualizador i:nth-child(3) { animation-delay: -0.6s; }
  .ecualizador i:nth-child(4) { animation-delay: -0.15s; }
  .ecualizador.quieto i {
    animation: none;
    height: 3px;
    background: var(--rejilla);
  }
  @keyframes barra {
    from { height: 3px; }
    to { height: 14px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ecualizador i { animation: none; height: 10px; }
  }

  /* Barra contraída: solo lo esencial, en columna. */
  :global(html[data-barra='oculta']) .transporte {
    padding: 0.6rem 0.25rem;
    justify-items: center;
  }
  :global(html[data-barra='oculta']) .fila {
    flex-direction: column;
  }
  :global(html[data-barra='oculta']) .etiqueta,
  :global(html[data-barra='oculta']) .texto,
  :global(html[data-barra='oculta']) .volumen input {
    display: none;
  }
</style>
