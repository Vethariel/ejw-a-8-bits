<script lang="ts">
  import '@fontsource/press-start-2p';
  import '@fontsource/atkinson-hyperlegible/400.css';
  import '@fontsource/atkinson-hyperlegible/700.css';
  import 'katex/dist/katex.min.css';
  import '#lib/estilos/global.css';
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();

  function forzarEscenario() {
    sessionStorage.setItem('ejw:forzar', 'si');
    window.__ejwEscenario?.();
  }
</script>

<!-- El taller ocupa el escenario entero. -->
<div class="escenario">
  {@render children()}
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
  .marca-aviso sup {
    color: var(--acento-1);
    font-size: 0.5rem;
  }
  .tenue {
    color: var(--tenue);
  }
  .aviso-pantalla button {
    justify-self: center;
    margin-top: 1rem;
  }
</style>
