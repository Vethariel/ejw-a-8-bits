<script lang="ts">
  import { audioTaller } from './audio';
  import Lienzo from './Lienzo.svelte';
  import type { Pincel } from './pixel';
  import { dibujarStereo } from './stereo';
  import { dibujarBanco } from './taller';

  // El menú principal (diseno.md, Sonido 4: «Pulsa para empezar»). El primer
  // botón que se pulsa habilita el audio. Desde aquí se sigue la historia
  // donde quedó, se empieza de nuevo, se entra al taller libre o se abren
  // los ajustes.
  let {
    progreso,
    onhistoria,
    onlibre,
    onajustes,
  }: {
    /** La escena donde quedó la historia, si ya se empezó. */
    progreso: { id: string; titulo: string } | null;
    onhistoria: (desde: 'continuar' | 'principio') => void;
    onlibre: () => void;
    onajustes: () => void;
  } = $props();

  let voz = $state(audioTaller.vozActiva);

  async function con(f: () => void) {
    audioTaller.vozActiva = voz;
    await audioTaller.iniciar();
    audioTaller.clic(true);
    f();
  }

  function dibujar(p: Pincel, t: number) {
    dibujarBanco(p, { tela: true, tapa: false, placa: false, foco: null });
    dibujarStereo(p, 100, 117, { pose: 'quieto', ojos: 'normal', mejillas: false, hablando: false, t });
  }
</script>

<div class="inicio">
  <Lienzo {dibujar} />
  <div class="velo"></div>

  <div class="titulo papel-laton escalon">
    <h1>e<sup>jω</sup> a 8 bits</h1>
    <p class="sub">El taller de Stereo</p>
    <nav class="menu" aria-label="Menú principal">
      {#if progreso}
        <!-- svelte-ignore a11y_autofocus -->
        <button type="button" class="opcion principal" autofocus onclick={() => con(() => onhistoria('continuar'))}>
          Continuar la historia <span class="donde">{progreso.id} · {progreso.titulo}</span>
        </button>
        <button type="button" class="opcion" onclick={() => con(() => onhistoria('principio'))}>Empezar desde el principio</button>
      {:else}
        <!-- svelte-ignore a11y_autofocus -->
        <button type="button" class="opcion principal" autofocus onclick={() => con(() => onhistoria('principio'))}>Empezar la historia</button>
      {/if}
      <button type="button" class="opcion" onclick={() => con(onlibre)}>Taller libre</button>
      <button type="button" class="opcion" onclick={() => con(onajustes)}>Ajustes</button>
    </nav>
    <p class="aviso">Este taller tiene sonido. Los volúmenes de Stereo y de las herramientas están en Ajustes.</p>
    <label class="voz">
      <input type="checkbox" bind:checked={voz} />
      Voz de Stereo
    </label>
  </div>
</div>

<style>
  .inicio {
    position: absolute;
    inset: 0;
  }
  .velo {
    position: absolute;
    inset: 0;
    background: rgb(26 15 10 / 0.55);
  }
  .titulo {
    position: absolute;
    left: 50%;
    top: 120px;
    transform: translateX(-50%);
    width: 760px;
    padding: 48px 56px 36px;
    text-align: center;
  }
  h1 {
    margin: 0;
    font-family: var(--fuente-pixel);
    font-size: 40px;
    font-weight: 400;
    line-height: 1.3;
  }
  .sub {
    margin: 12px 0 28px;
    font-family: var(--fuente-pixel);
    font-size: 14px;
    color: var(--t-laton-oscuro);
  }
  .menu {
    display: grid;
    justify-items: center;
    gap: 14px;
  }
  .opcion {
    border: 0;
    background: none;
    padding: 6px 16px;
    font-family: var(--fuente-pixel);
    font-size: 16px;
    color: var(--t-tinta);
    cursor: pointer;
  }
  .opcion:hover,
  .opcion:focus-visible {
    color: var(--t-cobre);
  }
  .opcion:hover::before,
  .opcion:focus-visible::before {
    content: '▶ ';
  }
  .principal {
    font-size: 20px;
    color: var(--t-cobre);
  }
  .donde {
    display: block;
    margin-top: 8px;
    font-family: var(--fuente-texto);
    font-size: 16px;
    color: var(--t-laton-oscuro);
  }
  .aviso {
    margin: 32px 0 14px;
    font-size: 19px;
  }
  .voz {
    display: inline-flex;
    gap: 10px;
    align-items: center;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
  }
  .voz input {
    width: 20px;
    height: 20px;
    accent-color: var(--t-cobre);
  }
</style>
