<script lang="ts">
  import { audioTaller } from './audio';
  import Lienzo from './Lienzo.svelte';
  import type { Pincel } from './pixel';
  import { dibujarStereo } from './stereo';
  import { dibujarBanco } from './taller';

  // «Pulsa para empezar» (diseno.md, Sonido 4). El primer gesto habilita el
  // audio; desde ahí la voz de Stereo suena a un volumen medio bajo, y los
  // experimentos siguen esperando a la calibración de M0-E02.
  let { onempezar }: { onempezar: () => void } = $props();

  let voz = $state(audioTaller.vozActiva);

  async function empezar() {
    audioTaller.vozActiva = voz;
    await audioTaller.iniciar();
    audioTaller.clic(true);
    onempezar();
  }

  function teclado(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return;
    if (e.target instanceof HTMLElement && e.target.closest('.voz')) return;
    e.preventDefault();
    void empezar();
  }

  function dibujar(p: Pincel, t: number) {
    dibujarBanco(p, { tela: true, tapa: false, placa: false, foco: null });
    dibujarStereo(p, 100, 117, { pose: 'quieto', ojos: 'normal', mejillas: false, hablando: false, t });
  }
</script>

<svelte:window onkeydown={teclado} />

<div class="inicio">
  <Lienzo {dibujar} />
  <div class="velo"></div>

  <div class="titulo papel-laton escalon">
    <h1>e<sup>jω</sup> a 8 bits</h1>
    <p class="sub">El taller de Stereo</p>
    <button type="button" class="empezar" onclick={empezar}>Pulsa para empezar</button>
    <p class="aviso">Este taller tiene sonido. La voz de Stereo empieza bajita; el volumen se ajusta en el parlante de pruebas.</p>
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
    top: 170px;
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
    margin: 12px 0 36px;
    font-family: var(--fuente-pixel);
    font-size: 14px;
    color: var(--t-laton-oscuro);
  }
  .empezar {
    border: 0;
    background: none;
    padding: 8px 16px;
    font-family: var(--fuente-pixel);
    font-size: 20px;
    color: var(--t-cobre);
    cursor: pointer;
    animation: parpadeo 1.1s steps(2) infinite;
  }
  @keyframes parpadeo {
    50% {
      opacity: 0.25;
    }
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
