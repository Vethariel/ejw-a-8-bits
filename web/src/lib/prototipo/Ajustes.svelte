<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { LINEAS_VOZ } from '#lib/voz/lineas.ts';
  import { urlVoz } from '#lib/voz/url.ts';
  import { AJUSTES_INICIALES, audioTaller, type Ajustes } from './audio';

  // Ajustes, fuera de la ficción: el volumen de Stereo y el de las
  // herramientas, cada uno por su lado. Se guardan entre visitas. Con
  // `pruebas`, cada volumen trae un botón para oírlo (solo desde el menú:
  // en una escena, la prueba se cruzaría con la voz y el tono de la escena).
  let { oncerrar, pruebas = false }: { oncerrar: () => void; pruebas?: boolean } = $props();

  let valores = $state<Ajustes>({ ...audioTaller.ajustes });

  function fijar(cual: keyof Ajustes, porcentaje: number) {
    valores[cual] = porcentaje / 100;
    audioTaller.fijarAjuste(cual, valores[cual]);
  }

  function restablecer() {
    fijar('stereo', AJUSTES_INICIALES.stereo * 100);
    fijar('herramientas', AJUSTES_INICIALES.herramientas * 100);
  }

  let probando = $state<keyof Ajustes | null>(null);
  let espera: ReturnType<typeof setTimeout> | undefined;
  async function probar(cual: keyof Ajustes) {
    await audioTaller.iniciar();
    pararPrueba();
    probando = cual;
    if (cual === 'stereo') {
      audioTaller.hablar(urlVoz(LINEAS_VOZ[0].id), () => (probando = null));
    } else {
      audioTaller.tonoReferencia();
      espera = setTimeout(pararPrueba, 1500);
    }
  }
  function pararPrueba() {
    clearTimeout(espera);
    if (probando === 'stereo') audioTaller.callar();
    if (probando === 'herramientas') audioTaller.pararTono();
    probando = null;
  }

  // Mientras el panel está abierto, el teclado es suyo: Espacio, Intro y las
  // flechas no llegan a la escena de atrás. Escape lo cierra.
  function teclado(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      oncerrar();
    }
    e.stopPropagation();
  }
  onMount(() => window.addEventListener('keydown', teclado, true));
  onDestroy(() => {
    window.removeEventListener('keydown', teclado, true);
    pararPrueba();
  });

  const FILAS: { cual: keyof Ajustes; nombre: string; detalle: string }[] = [
    { cual: 'stereo', nombre: 'Voz de Stereo', detalle: 'Su voz y sus ruiditos.' },
    { cual: 'herramientas', nombre: 'Herramientas', detalle: 'Lo que suena por el parlante del taller: tonos, la canción y los clics.' },
  ];
</script>

<div class="velo" role="presentation" onpointerdown={(e) => e.target === e.currentTarget && oncerrar()}>
  <div class="panel papel-laton escalon" role="dialog" aria-modal="true" aria-labelledby="titulo-ajustes">
    <h2 id="titulo-ajustes">Ajustes</h2>

    {#each FILAS as f (f.cual)}
      {@const porcentaje = Math.round(valores[f.cual] * 100)}
      <div class="fila">
        <label for="vol-{f.cual}">
          <strong>{f.nombre}</strong>
          <span>{f.detalle}</span>
        </label>
        <input id="vol-{f.cual}" type="range" min="0" max="100" step="5" value={porcentaje} oninput={(e) => fijar(f.cual, Number(e.currentTarget.value))} />
        <span class="lectura">{porcentaje} %</span>
        {#if pruebas}
          <button type="button" class="boton-laton" aria-pressed={probando === f.cual} onclick={() => (probando === f.cual ? pararPrueba() : probar(f.cual))}>
            {probando === f.cual ? 'Parar' : 'Probar'}
          </button>
        {/if}
      </div>
    {/each}

    <p class="nota">El volumen de las herramientas se aplica después del medidor del parlante: las lecturas en dB de los retos no cambian.</p>

    <div class="acciones">
      <button type="button" class="enlace" onclick={restablecer}>Volver a los valores iniciales</button>
      <button type="button" class="boton-laton" onclick={oncerrar}>Listo</button>
    </div>
  </div>
</div>

<style>
  .velo {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: rgb(26 15 10 / 0.6);
    z-index: 30;
  }
  .panel {
    width: 760px;
    padding: 40px 48px 32px;
    display: grid;
    gap: 22px;
  }
  h2 {
    margin: 0 0 4px;
    font-family: var(--fuente-pixel);
    font-size: 22px;
    font-weight: 400;
    color: var(--t-tinta);
  }
  .fila {
    display: grid;
    grid-template-columns: 1fr 240px 64px 92px;
    align-items: center;
    gap: 16px;
  }
  label {
    display: grid;
    gap: 2px;
    font-size: 18px;
  }
  label span {
    font-size: 15px;
    opacity: 0.8;
  }
  input[type='range'] {
    width: 100%;
    accent-color: var(--t-cobre);
    cursor: pointer;
  }
  .lectura {
    font-family: var(--fuente-pixel);
    font-size: 12px;
    text-align: right;
  }
  .fila .boton-laton {
    justify-content: center;
  }
  .nota {
    margin: 0;
    font-size: 15px;
    opacity: 0.8;
  }
  .acciones {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .enlace {
    border: 0;
    background: none;
    padding: 0;
    color: var(--t-cobre);
    font: inherit;
    font-size: 16px;
    text-decoration: underline;
    cursor: pointer;
  }
</style>
