<script lang="ts">
  import '#lib/prototipo/taller.css';
  import { onMount } from 'svelte';
  import { audioTaller } from '#lib/prototipo/audio.ts';
  import Escena from '#lib/prototipo/Escena.svelte';
  import { cargarEscena } from '#lib/prototipo/escenas.ts';
  import { ESCENAS } from '#lib/prototipo/escenarios.ts';
  import Expresiones from '#lib/prototipo/Expresiones.svelte';
  import Inicio from '#lib/prototipo/Inicio.svelte';
  import Mesa from '#lib/prototipo/Mesa.svelte';

  // Prototipo de la interfaz del taller (diseno.md, pendientes: «Prototipo del
  // taller steampunk»). Inicio, las escenas del guion en orden (cada una sale
  // de su .md y su puesta en escena), la primera mesa y la hoja de los ojos de
  // Stereo. La barra de revisión de arriba está fuera de la ficción.
  type Pantalla = 'inicio' | 'mesa-e05' | 'mesa-e11' | 'ojos' | (typeof ESCENAS)[number]['id'];
  let pantalla = $state<Pantalla>('inicio');

  const escena = $derived(ESCENAS.find((e) => e.id === pantalla));
  const siguiente = $derived(escena ? ESCENAS[ESCENAS.indexOf(escena) + 1] : undefined);

  async function ir(p: Pantalla) {
    if (p !== 'inicio') await audioTaller.iniciar();
    pantalla = p;
  }

  const OPCIONES: [Pantalla, string][] = [
    ['inicio', 'Inicio'],
    ...ESCENAS.map((e): [Pantalla, string] => [e.id, e.id]),
    ['mesa-e05', 'Mesa · M0-E05'],
    ['mesa-e11', 'Mesa · M0-E11'],
    ['ojos', 'Ojos de Stereo'],
  ];

  // Enlace directo para revisar: /prototipo/?pantalla=M0-E02 (o mesa-e05, mesa-e11, ojos).
  // Sin el gesto de «Pulsa para empezar», la voz no suena hasta el primer clic.
  onMount(() => {
    const pedida = new URLSearchParams(location.search).get('pantalla');
    const opcion = OPCIONES.find(([id]) => id === pedida || (pedida === 'banco' && id === 'M0-E01'));
    if (opcion) pantalla = opcion[0];
  });
</script>

<svelte:head>
  <title>Prototipo del taller · e^jω a 8 bits</title>
</svelte:head>

<div class="taller">
  {#key pantalla}
    {#if pantalla === 'inicio'}
      <Inicio onempezar={() => (pantalla = ESCENAS[0].id)} />
    {:else if escena}
      <!-- La escena sale de docs/guion/<módulo>/<escena>.md y su puesta en escena. -->
      {#await cargarEscena(escena.id) then pasos}
        <Escena {pasos} escenario={escena.escenario} id={escena.id} {siguiente} onfin={() => ir(siguiente?.id ?? 'mesa-e05')} />
      {:catch error}
        <p class="falla">No se pudo cargar {escena.id}: {error.message}</p>
      {/await}
    {:else if pantalla === 'ojos'}
      <Expresiones />
    {:else}
      <Mesa momento={pantalla === 'mesa-e05' ? 'M0-E05' : 'M0-E11'} />
    {/if}
  {/key}

  <nav class="revision" aria-label="Revisión del prototipo">
    <span>Prototipo</span>
    {#each OPCIONES as [id, nombre] (id)}
      <button type="button" aria-current={pantalla === id ? 'page' : undefined} onclick={() => ir(id)}>{nombre}</button>
    {/each}
  </nav>
</div>

<style>
  .falla {
    position: absolute;
    inset: 40% 0 auto;
    text-align: center;
    color: var(--t-papel);
    font-size: 20px;
  }
  .revision {
    position: absolute;
    right: 8px;
    top: 8px;
    display: flex;
    gap: 2px;
    align-items: center;
    padding: 3px;
    background: rgb(7 6 13 / 0.78);
    font-family: system-ui, sans-serif;
    font-size: 11px;
    z-index: 10;
  }
  .revision span {
    padding: 0 6px;
    color: #8f8ab0;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .revision button {
    border: 0;
    padding: 3px 8px;
    background: none;
    color: #e8e6f5;
    font: inherit;
    cursor: pointer;
  }
  .revision button[aria-current='page'] {
    background: #3a3560;
  }
</style>
