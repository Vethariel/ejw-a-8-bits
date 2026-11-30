<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import ProgresoModulo from './ProgresoModulo.svelte';
  import { MODULOS, retosDe } from '../lecciones';

  const normalizar = (ruta: string) => ruta.replace(/\/?$/, '/');
  const esActual = (href: string) => normalizar(page.url.pathname) === normalizar(href);
  const inicio = resolve('/');
</script>

<nav aria-label="Módulos">
  <a class="inicio" href={inicio} aria-current={esActual(inicio) ? 'page' : undefined} title="Inicio">
    <span class="icono-inicio" aria-hidden="true">⌂</span><span class="nombre">Inicio</span>
  </a>
  <p class="titulo">Módulos</p>
  <ol>
    {#each MODULOS as m (m.id)}
      {@const href = resolve('/modulos/[id]', { id: m.id })}
      <li class:actual={esActual(href)} class:pronto={m.estado === 'proximamente'}>
        <a {href} aria-current={esActual(href) ? 'page' : undefined} title={m.titulo}>
          <span class="numero">{String(m.numero).padStart(2, '0')}</span>
          <span class="nombre">{m.titulo}</span>
        </a>
        <span class="detalle">
          {#if m.estado === 'proximamente'}
            <span class="estado">pronto</span>
          {:else}
            <ProgresoModulo ids={retosDe(m.id)} compacto />
          {/if}
        </span>
      </li>
    {/each}
  </ol>
</nav>

<style>
  nav {
    font-size: 0.95rem;
  }
  .inicio {
    display: flex;
    gap: 0.6rem;
    align-items: baseline;
    color: var(--texto);
    text-decoration: none;
    padding: 0.35rem 0.5rem;
    margin-bottom: 0.75rem;
    border-left: 4px solid transparent;
  }
  .inicio[aria-current='page'] {
    border-left-color: var(--acento-1);
    background: var(--fondo);
  }
  .titulo {
    font-family: var(--fuente-pixel);
    font-size: 0.55rem;
    color: var(--tenue);
    text-transform: uppercase;
    margin: 0 0 0.5rem 0.5rem;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.15rem;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.35rem 0.5rem;
    border-left: 4px solid transparent;
  }
  li.actual {
    border-left-color: var(--acento-1);
    background: var(--fondo);
  }
  li a {
    display: flex;
    gap: 0.6rem;
    align-items: baseline;
    min-width: 0;
    color: var(--texto);
    text-decoration: none;
  }
  .nombre {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  a:hover .nombre {
    text-decoration: underline;
  }
  .pronto a {
    color: var(--tenue);
  }
  .numero {
    font-family: var(--fuente-pixel);
    font-size: 0.6rem;
    color: var(--tenue);
  }
  .estado {
    font-size: 0.75rem;
    color: var(--tenue);
  }
  .icono-inicio {
    width: 1rem;
    text-align: center;
    color: var(--tenue);
  }

  /* Barra contraída: solo números (el título va en el tooltip). */
  :global(html[data-barra='oculta']) .nombre,
  :global(html[data-barra='oculta']) .detalle,
  :global(html[data-barra='oculta']) .titulo {
    display: none;
  }
  :global(html[data-barra='oculta']) li,
  :global(html[data-barra='oculta']) .inicio {
    justify-content: center;
    padding: 0.45rem 0;
  }
  :global(html[data-barra='oculta']) .numero {
    font-size: 0.7rem;
  }
</style>
