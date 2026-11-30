<script lang="ts">
  import type { Snippet } from 'svelte';
  import { onMount } from 'svelte';
  import { replaceState } from '$app/navigation';
  import { resolve } from '$app/paths';
  import ProgresoModulo from '../componentes/ProgresoModulo.svelte';
  import { respuestas } from '../estado/progreso';
  import { fragmento, guardarPosicion, pasosVistos } from '../estado/posicion';
  import { buscarModulo, retosDe, vecinos } from '../lecciones';
  import { crearRecorrido } from './recorrido.svelte';

  interface Props {
    /** Id del módulo, como está en src/lib/lecciones/index.ts. */
    id: string;
    /** Los pasos de la lección (<Paso>). */
    children: Snippet;
  }

  let { id, children }: Props = $props();

  // svelte-ignore state_referenced_locally
  const modulo = buscarModulo(id)!;
  // svelte-ignore state_referenced_locally
  const { anterior, siguiente } = vecinos(id);
  // svelte-ignore state_referenced_locally
  const retos = retosDe(id);
  const recorrido = crearRecorrido();

  let montado = $state(false);
  let pantallas: HTMLElement | undefined = $state();

  const primero = $derived(recorrido.indice === 0);
  const ultimo = $derived(recorrido.indice >= recorrido.total - 1);
  const indicador = $derived.by(() => {
    const { paso, pantalla } = recorrido.actual;
    const info = recorrido.pasos[paso];
    if (!info) return '';
    const partes = [];
    if (recorrido.pasos.length > 1) partes.push(`Paso ${paso + 1} de ${recorrido.pasos.length}`);
    if (info.pantallas > 1) partes.push(`pantalla ${pantalla + 1} de ${info.pantallas}`);
    return partes.join(' · ');
  });

  function ir(i: number, enfocar = true) {
    recorrido.ir(i);
    if (enfocar) {
      requestAnimationFrame(() => pantallas?.querySelector<HTMLElement>('.pantalla:not([hidden])')?.focus({ preventScroll: true }));
    }
  }

  onMount(() => {
    // Pantalla inicial: la del enlace (#paso-N o #paso-N-P) o la última vista en este módulo.
    const delEnlace = /^#paso-(\d+)(?:-(\d+))?$/.exec(location.hash);
    const guardada = pasosVistos.get()[id];
    if (delEnlace) recorrido.ir(recorrido.indiceDe(Number(delEnlace[1]) - 1, Number(delEnlace[2] ?? 1) - 1));
    else if (guardada) recorrido.ir(recorrido.indiceDe(guardada.paso - 1, guardada.pagina - 1));
    montado = true;

    const alPaso = (e: Event) => {
      const d = (e as CustomEvent<number>).detail;
      if ((d > 0 && !ultimo) || (d < 0 && !primero)) ir(recorrido.indice + d);
    };
    document.addEventListener('ejw:paso', alPaso);
    return () => document.removeEventListener('ejw:paso', alPaso);
  });

  // Recordar la posición y reflejarla en la URL.
  $effect(() => {
    if (!montado) return;
    const { paso, pantalla } = recorrido.actual;
    const posicion = { paso: paso + 1, pagina: pantalla + 1 };
    replaceState(fragmento(posicion), {});
    guardarPosicion({
      modulo: id,
      numero: modulo.numero,
      titulo: modulo.titulo,
      tituloPaso: recorrido.pasos[paso]?.titulo ?? '',
      ...posicion,
    });
  });

  /** Un paso está completo cuando todos sus retos tienen respuesta. */
  function pasoCompleto(i: number): boolean {
    const ids = recorrido.pasos[i]?.retos ?? [];
    return ids.length > 0 && ids.every((r) => $respuestas[r]);
  }
</script>

<div class="leccion">
  <!-- Las pantallas van primero en el documento para que los pasos se registren
       antes de dibujar el encabezado; la rejilla las ubica en su lugar. -->
  <div class="pantallas" bind:this={pantallas}>
    {@render children()}
  </div>

  <header class="encabezado">
    <div class="identidad">
      <span class="eyebrow">Módulo {modulo.numero}</span>
      <h1>{modulo.titulo}</h1>
    </div>
    {#if recorrido.pasos.length > 1}
      <nav class="pasos" aria-label="Pasos del módulo">
        <ol>
          {#each recorrido.pasos as paso, i (i)}
            <li>
              <button
                type="button"
                aria-current={recorrido.actual.paso === i ? 'step' : undefined}
                class:hecho={pasoCompleto(i)}
                title={paso.titulo}
                onclick={() => ir(recorrido.indiceDe(i))}
              >
                <span class="num">{i + 1}</span>
                <span class="t">{paso.titulo}</span>
              </button>
            </li>
          {/each}
        </ol>
      </nav>
    {/if}
    <ProgresoModulo ids={retos} />
  </header>

  <nav class="controles" aria-label="Navegación del módulo">
    <div class="lado">
      {#if !primero}
        <button type="button" class="secundario" onclick={() => ir(recorrido.indice - 1)}>← Anterior</button>
      {:else if anterior}
        <a class="boton secundario" href={resolve('/modulos/[id]', { id: anterior.id })}>← Módulo {anterior.numero}</a>
      {/if}
    </div>
    <span class="indicador" aria-live="polite">{indicador}</span>
    <div class="lado derecha">
      {#if !ultimo}
        <button type="button" class="principal" onclick={() => ir(recorrido.indice + 1)}>Siguiente →</button>
      {:else if siguiente}
        <a class="boton principal" href={resolve('/modulos/[id]', { id: siguiente.id })}>
          Módulo {siguiente.numero}: {siguiente.titulo} →
        </a>
      {/if}
    </div>
  </nav>
</div>

<style>
  /* La lección ocupa exactamente el área de trabajo: encabezado, pantalla y controles. */
  .leccion {
    display: grid;
    grid-template-areas: 'encabezado' 'pantallas' 'controles';
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 56px minmax(0, 1fr) 60px;
    height: 100%;
    padding: 0 28px;
  }
  .pantallas {
    grid-area: pantallas;
    min-height: 0;
    padding: 20px 0 12px;
  }
  .pantallas > :global(.paso:not([hidden])) {
    height: 100%;
  }

  .encabezado {
    grid-area: encabezado;
    display: flex;
    align-items: center;
    gap: 1.5rem;
    border-bottom: 2px solid var(--rejilla);
  }
  .identidad {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;
    white-space: nowrap;
  }
  .eyebrow {
    font-family: var(--fuente-pixel);
    font-size: 0.55rem;
    color: var(--acento-2);
    text-transform: uppercase;
  }
  h1 {
    margin: 0;
    font-size: 0.85rem;
  }
  .pasos {
    flex: 1;
    min-width: 0;
    align-self: stretch;
    overflow: hidden;
  }
  .pasos ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    height: 100%;
    gap: 0.75rem;
  }
  .pasos li {
    min-width: 0;
  }
  .pasos button {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    height: 100%;
    max-width: 16rem;
    border: 0;
    border-bottom: 4px solid transparent;
    box-shadow: none;
    background: none;
    color: var(--tenue);
    padding: 0 0.6rem;
    font-size: 0.85rem;
  }
  .pasos button:hover {
    color: var(--texto);
  }
  .pasos button[aria-current='step'] {
    color: var(--texto);
    border-bottom-color: var(--acento-1);
  }
  .pasos button:active {
    transform: none;
  }
  .t {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .num {
    flex: none;
    font-family: var(--fuente-pixel);
    font-size: 0.5rem;
    display: inline-grid;
    place-items: center;
    width: 1.4rem;
    height: 1.4rem;
    border: 2px solid currentColor;
  }
  .pasos button.hecho .num {
    background: var(--acento-4);
    border-color: var(--acento-4);
    color: var(--fondo);
  }

  .controles {
    grid-area: controles;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 1rem;
    border-top: 2px solid var(--rejilla);
  }
  .lado {
    display: flex;
    gap: 0.5rem;
  }
  .derecha {
    justify-content: flex-end;
  }
  .indicador {
    color: var(--tenue);
    font-size: 0.9rem;
  }
</style>
