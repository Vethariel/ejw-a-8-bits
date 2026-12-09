<script lang="ts">
  import '#lib/prototipo/taller.css';
  import { onMount } from 'svelte';
  import { resolve } from '$app/paths';
  import Ajustes from '#lib/prototipo/Ajustes.svelte';
  import { audioTaller } from '#lib/prototipo/audio.ts';
  import Escena from '#lib/prototipo/Escena.svelte';
  import { cargarEscena } from '#lib/prototipo/escenas.ts';
  import { ESCENAS } from '#lib/prototipo/escenarios.ts';
  import Expresiones from '#lib/prototipo/Expresiones.svelte';
  import Inicio from '#lib/prototipo/Inicio.svelte';
  import Libre from '#lib/prototipo/Libre.svelte';
  import Mesa from '#lib/prototipo/Mesa.svelte';

  // Prototipo de la interfaz del taller (diseno.md, pendientes: «Prototipo del
  // taller steampunk»). Inicio, las escenas del guion en orden (cada una sale
  // de su .md y su puesta en escena), la primera mesa y la hoja de los ojos de
  // Stereo. La barra de revisión de arriba está fuera de la ficción.
  type Pantalla = 'inicio' | 'libre' | 'mesa-e05' | 'mesa-e11' | 'ojos' | (typeof ESCENAS)[number]['id'];
  let pantalla = $state<Pantalla>('inicio');
  let ajustes = $state(false);

  const escena = $derived(ESCENAS.find((e) => e.id === pantalla));
  const siguiente = $derived(escena ? ESCENAS[ESCENAS.indexOf(escena) + 1] : undefined);

  // Dónde quedó la historia: la escena en curso. Al volver del inicio, sigue desde su comienzo.
  const CLAVE_PROGRESO = 'ejw8.progreso';
  let progreso = $state<{ id: string; titulo: string } | null>(null);
  $effect(() => {
    if (!escena) return;
    progreso = { id: escena.id, titulo: escena.titulo };
    localStorage.setItem(CLAVE_PROGRESO, escena.id);
  });

  async function ir(p: Pantalla) {
    if (p !== 'inicio') await audioTaller.iniciar();
    ajustes = false;
    pantalla = p;
  }

  const OPCIONES: [Pantalla, string][] = [
    ['inicio', 'Inicio'],
    ['libre', 'Libre'],
    ...ESCENAS.map((e): [Pantalla, string] => [e.id, e.id]),
    ['mesa-e05', 'Mesa · M0-E05'],
    ['mesa-e11', 'Mesa · M0-E11'],
    ['ojos', 'Ojos de Stereo'],
  ];

  // La presentación (presentacion/, en Slidev) se publica junto al taller en
  // <base>/presentacion/. En desarrollo la sirve su propio `npm run dev`.
  const PRESENTACION = import.meta.env.DEV ? 'http://localhost:3030/' : `${resolve('/')}presentacion/`;

  // Enlace directo para revisar: /?pantalla=M0-E02 (o mesa-e05, mesa-e11, ojos).
  // Sin el gesto de «Pulsa para empezar», la voz no suena hasta el primer clic.
  onMount(() => {
    const pedida = new URLSearchParams(location.search).get('pantalla');
    const opcion = OPCIONES.find(([id]) => id === pedida || (pedida === 'banco' && id === 'M0-E01'));
    if (opcion) pantalla = opcion[0];
    const guardado = ESCENAS.find((e) => e.id === localStorage.getItem(CLAVE_PROGRESO));
    if (guardado && !progreso) progreso = { id: guardado.id, titulo: guardado.titulo };
  });
</script>

<svelte:head>
  <title>e^jω a 8 bits</title>
</svelte:head>

<div class="taller">
  {#key pantalla}
    {#if pantalla === 'inicio'}
      <Inicio
        {progreso}
        onhistoria={(desde) => ir(desde === 'continuar' && progreso ? progreso.id : ESCENAS[0].id)}
        onlibre={() => ir('libre')}
        onajustes={() => (ajustes = true)}
      />
    {:else if pantalla === 'libre'}
      <Libre />
    {:else if escena}
      <!-- La escena sale de docs/guion/<módulo>/<escena>.md y su puesta en escena. -->
      {#await cargarEscena(escena.id) then pasos}
        <Escena {pasos} escenario={escena.escenario} id={escena.id} {siguiente} onfin={() => ir(siguiente?.id ?? 'inicio')} />
      {:catch error}
        <p class="falla">No se pudo cargar {escena.id}: {error.message}</p>
      {/await}
    {:else if pantalla === 'ojos'}
      <Expresiones />
    {:else}
      <Mesa momento={pantalla === 'mesa-e05' ? 'M0-E05' : 'M0-E11'} />
    {/if}
  {/key}

  {#if pantalla !== 'inicio'}
    <!-- Fuera de la ficción: volver al menú (la historia sigue luego desde esta escena) y los ajustes. -->
    <div class="sistema">
      <button type="button" class="boton-laton" onclick={() => ir('inicio')} title="Menú principal" aria-label="Menú principal">⌂</button>
      <button type="button" class="boton-laton" onclick={() => (ajustes = true)} title="Ajustes" aria-label="Ajustes">⚙</button>
    </div>
  {/if}

  {#if ajustes}
    <Ajustes pruebas={pantalla === 'inicio'} oncerrar={() => (ajustes = false)} />
  {/if}

  <nav class="revision" aria-label="Revisión del prototipo">
    <span>Prototipo</span>
    {#each OPCIONES as [id, nombre] (id)}
      <button type="button" aria-current={pantalla === id ? 'page' : undefined} onclick={() => ir(id)}>{nombre}</button>
    {/each}
    <!-- rel="external": sale del router y el prerender no la busca (se compila aparte). -->
    <a href={PRESENTACION} rel="external">Presentación</a>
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
  .sistema {
    position: absolute;
    left: 36px;
    top: 116px;
    display: grid;
    gap: 14px;
    z-index: 6;
  }
  .sistema button {
    min-width: 52px;
    justify-content: center;
    font-family: system-ui, sans-serif;
    font-size: 18px;
    line-height: 1;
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
  .revision button,
  .revision a {
    border: 0;
    padding: 3px 8px;
    background: none;
    color: #e8e6f5;
    font: inherit;
    text-decoration: none;
    cursor: pointer;
  }
  .revision a {
    margin-left: 4px;
    border-left: 1px solid #3a3560;
    color: #ffd23f;
  }
  .revision button[aria-current='page'] {
    background: #3a3560;
  }
</style>
