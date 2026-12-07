<script lang="ts">
  import '@fontsource/press-start-2p';
  import '@fontsource/atkinson-hyperlegible/400.css';
  import '@fontsource/atkinson-hyperlegible/700.css';
  import 'katex/dist/katex.min.css';
  import '#lib/estilos/global.css';
  import type { Snippet } from 'svelte';
  import { onNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import BarraModulos from '#lib/componentes/BarraModulos.svelte';
  import Transporte from '#lib/componentes/Transporte.svelte';
  import { detenerTodo } from '#lib/audio/contexto.ts';
  import { sonando } from '#lib/estado/audio.ts';

  let { children }: { children: Snippet } = $props();

  // El prototipo del taller ocupa el escenario entero: sin barra ni atajos del aplicativo.
  const prototipo = $derived(page.route.id?.startsWith('/prototipo') ?? false);

  let atajosAbiertos = $state(false);
  let botonCerrar: HTMLButtonElement | undefined = $state();
  let focoPrevio: HTMLElement | null = null;

  function alternarBarra() {
    const raiz = document.documentElement;
    const ocultar = raiz.dataset.barra !== 'oculta';
    if (ocultar) raiz.dataset.barra = 'oculta';
    else delete raiz.dataset.barra;
    localStorage.setItem('ejw:barra', ocultar ? 'oculta' : 'visible');
  }

  function abrirAtajos() {
    focoPrevio = document.activeElement as HTMLElement | null;
    atajosAbiertos = true;
    requestAnimationFrame(() => botonCerrar?.focus());
  }

  function cerrarAtajos() {
    atajosAbiertos = false;
    focoPrevio?.focus();
  }

  const enControl = (el: EventTarget | null) =>
    el instanceof HTMLElement && !!el.closest('input, select, textarea, [contenteditable="true"]');

  function teclado(e: KeyboardEvent) {
    if (prototipo) return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    if (atajosAbiertos) {
      if (e.key === 'Escape' || e.key === '?') {
        e.preventDefault();
        cerrarAtajos();
      }
      return;
    }
    if (enControl(e.target)) return;

    switch (e.key) {
      case ' ': {
        // Sobre un botón o enlace, el espacio conserva su función normal.
        if (e.target instanceof HTMLElement && e.target.closest('button, a, summary')) return;
        e.preventDefault();
        if (sonando.get()) detenerTodo();
        else document.querySelector<HTMLButtonElement>('#contenido [data-escuchar]')?.click();
        break;
      }
      case 'ArrowRight':
      case 'ArrowLeft':
        e.preventDefault();
        document.dispatchEvent(new CustomEvent('ejw:paso', { detail: e.key === 'ArrowRight' ? 1 : -1 }));
        break;
      case 'm':
      case 'M':
        alternarBarra();
        break;
      case '?':
        abrirAtajos();
        break;
    }
  }

  function forzarEscenario() {
    sessionStorage.setItem('ejw:forzar', 'si');
    window.__ejwEscenario?.();
  }

  // Transición suave del área de trabajo al cambiar de página; la barra lateral no se mueve.
  onNavigate((navegacion) => {
    if (!document.startViewTransition || navegacion.from?.url.pathname === navegacion.to?.url.pathname) return;
    return new Promise((listo) => {
      document.startViewTransition(async () => {
        listo();
        await navegacion.complete;
      });
    });
  });
</script>

<svelte:window onkeydown={teclado} />

<div class="escenario">
  {#if prototipo}
    {@render children()}
  {:else}
  <div class="app">
    <!-- Única barra del aplicativo: marca, módulos y audio. -->
    <aside class="barra" id="barra">
      <div class="marca">
        <a class="logo" href={resolve('/')} title="Inicio">
          <span>e<sup>jω</sup></span><span class="resto">&nbsp;a 8 bits</span>
        </a>
        <button
          type="button"
          class="alternar icono"
          onclick={alternarBarra}
          aria-controls="barra"
          aria-label="Contraer o expandir la barra (M)"
          title="Contraer o expandir (M)"
        >
          <span aria-hidden="true" class="flecha"></span>
        </button>
      </div>
      <div class="navegacion">
        <BarraModulos />
      </div>
      <Transporte onatajos={abrirAtajos} />
    </aside>

    <main id="contenido" class="espacio">
      {@render children()}
    </main>
  </div>
  {/if}

  {#if atajosAbiertos}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="capa" onclick={(e) => e.target === e.currentTarget && cerrarAtajos()}>
      <div class="atajos" role="dialog" aria-modal="true" aria-labelledby="titulo-atajos">
        <h2 id="titulo-atajos">Atajos de teclado</h2>
        <dl>
          <dt><kbd>Espacio</kbd></dt><dd>Escuchar o detener el experimento</dd>
          <dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Pantalla anterior o siguiente</dd>
          <dt><kbd>M</kbd></dt><dd>Contraer o expandir la barra lateral</dd>
          <dt><kbd>?</kbd></dt><dd>Esta ayuda</dd>
          <dt><kbd>Esc</kbd></dt><dd>Cerrar</dd>
        </dl>
        <p>Los atajos no actúan mientras escribes o mueves un control.</p>
        <p>Después de la primera visita, el aplicativo funciona sin conexión.</p>
        <button type="button" bind:this={botonCerrar} onclick={cerrarAtajos}>Cerrar</button>
      </div>
    </div>
  {/if}
</div>

<div class="aviso-pantalla" role="alert">
  <p class="marca-aviso">e<sup>jω</sup> a 8 bits</p>
  <p>Este aplicativo está pensado para pantallas de computador. La versión móvil todavía no está disponible.</p>
  <p class="tenue">Ábrelo en una ventana de al menos 880 × 495 píxeles.</p>
  <button type="button" onclick={forzarEscenario}>Ver de todas formas</button>
</div>

<style>
  /* Escenario: llena la ventana; mínimo lógico 1600×900 (ver src/app.html). */
  .escenario {
    position: fixed;
    top: 0;
    left: 0;
    width: var(--ancho, 1600px);
    height: var(--alto, 900px);
    transform: scale(var(--escala, 1));
    transform-origin: 0 0;
    background: var(--fondo);
    overflow: hidden;
  }
  :global(html[data-pantalla='pequena']) .escenario {
    display: none;
  }

  .app {
    display: grid;
    width: 100%;
    height: 100%;
    grid-template-columns: 240px minmax(0, 1fr);
  }
  :global(html[data-barra='oculta']) .app {
    grid-template-columns: 64px minmax(0, 1fr);
  }

  .barra {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    min-height: 0;
    border-right: 2px solid var(--rejilla);
    background: var(--panel);
    view-transition-name: barra;
  }
  .marca {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    height: 56px;
    padding: 0 0.6rem 0 1rem;
    border-bottom: 2px solid var(--rejilla);
  }
  .logo {
    font-family: var(--fuente-pixel);
    font-size: 0.8rem;
    color: var(--texto);
    text-decoration: none;
    white-space: nowrap;
  }
  .logo sup,
  .marca-aviso sup {
    color: var(--acento-1);
    font-size: 0.5rem;
  }
  .alternar {
    padding: 0.2rem 0.45rem;
    line-height: 1;
  }
  .flecha::before {
    content: '«';
  }
  .navegacion {
    min-height: 0;
    overflow: hidden;
    padding: 0.75rem 0.5rem;
  }
  :global(html[data-barra='oculta']) .marca {
    flex-direction: column;
    justify-content: center;
    gap: 0.4rem;
    padding: 0.4rem 0;
    height: 72px;
  }
  :global(html[data-barra='oculta']) .resto {
    display: none;
  }
  :global(html[data-barra='oculta']) .flecha::before {
    content: '»';
  }
  :global(html[data-barra='oculta']) .navegacion {
    padding: 0.75rem 0.25rem;
  }

  .espacio {
    min-height: 0;
    overflow: hidden;
    view-transition-name: espacio;
  }

  .capa {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--sombra) 70%, transparent);
  }
  .atajos {
    background: var(--panel);
    border: 2px solid var(--texto);
    box-shadow: 6px 6px 0 var(--sombra);
    padding: 1.25rem 1.5rem;
    width: 30rem;
  }
  .atajos dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.5rem 1rem;
  }
  .atajos dd {
    margin: 0;
  }
  .atajos p {
    color: var(--tenue);
    font-size: 0.9rem;
  }
  kbd {
    font-family: var(--fuente-pixel);
    font-size: 0.6rem;
    border: 2px solid var(--rejilla);
    padding: 0.15rem 0.35rem;
    background: var(--fondo);
  }

  .aviso-pantalla {
    display: none;
  }
  :global(html[data-pantalla='pequena']) .aviso-pantalla {
    display: grid;
    align-content: center;
    gap: 0.5rem;
    min-height: 100dvh;
    padding: 2rem;
    text-align: center;
  }
  .aviso-pantalla p {
    margin: 0;
  }
  .marca-aviso {
    font-family: var(--fuente-pixel);
    margin-bottom: 1rem !important;
  }
  .tenue {
    color: var(--tenue);
  }
  .aviso-pantalla button {
    justify-self: center;
    margin-top: 1rem;
  }
</style>
