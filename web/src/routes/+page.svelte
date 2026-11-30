<script lang="ts">
  import { resolve } from '$app/paths';
  import Continuar from '#lib/componentes/Continuar.svelte';
  import ProgresoModulo from '#lib/componentes/ProgresoModulo.svelte';
  import PanelProgreso from '#lib/componentes/PanelProgreso.svelte';
  import { MODULOS, retosDe } from '#lib/lecciones/index.ts';

  const primero = MODULOS.find((m) => m.estado !== 'proximamente') ?? MODULOS[0];
</script>

<svelte:head>
  <title>e^jω a 8 bits</title>
  <meta name="description" content="Teoría de la información y sistemas de comunicación a través del sonido." />
</svelte:head>

<div class="inicio">
  <section class="portada">
    <h1>Ver y oír las matemáticas de las comunicaciones</h1>
    <p>
      Cada módulo conecta una fórmula del curso con un experimento sonoro que puedes manipular. Ves la señal, su
      espectro y la ecuación, y oyes en el mismo instante lo que cada operación le hace a la música.
    </p>
    <p>
      Los módulos forman una cadena: la señal que construyas en uno te acompaña en el siguiente, desde un fasor que
      gira hasta un tren de pulsos listo para transmitir.
    </p>
    <Continuar primerModulo={{ id: primero.id, titulo: primero.titulo }} />
    <div class="progreso">
      <h2>Tu progreso</h2>
      <PanelProgreso />
    </div>
  </section>

  <section class="mapa" aria-labelledby="titulo-mapa">
    <h2 id="titulo-mapa">Mapa del curso</h2>
    <ol>
      {#each MODULOS as m (m.id)}
        <li class="tarjeta" class:pronto={m.estado === 'proximamente'}>
          <a href={resolve('/modulos/[id]', { id: m.id })}>
            <span class="numero">{String(m.numero).padStart(2, '0')}</span>
            <span class="titulo">{m.titulo}</span>
          </a>
          <p>{m.experimento}</p>
          {#if m.estado === 'proximamente'}
            <span class="estado">En construcción</span>
          {:else}
            <ProgresoModulo ids={retosDe(m.id)} />
          {/if}
        </li>
      {/each}
    </ol>
  </section>
</div>

<style>
  /* La portada llena el área de trabajo, sin desplazamiento. */
  .inicio {
    display: grid;
    grid-template-columns: minmax(22rem, 1fr) minmax(0, 2fr);
    gap: 2.5rem;
    height: 100%;
    padding: 32px;
  }
  .portada {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  h1 {
    font-size: 1.2rem;
    line-height: 1.6;
    margin: 0 0 1rem;
  }
  .portada :global(.continuar) {
    align-self: flex-start;
    margin-top: 0.75rem;
  }
  .progreso {
    margin-top: auto;
    border-top: 2px solid var(--rejilla);
    padding-top: 1rem;
  }
  .mapa {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    min-height: 0;
  }
  .mapa ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: minmax(0, 1fr);
    gap: 1rem;
  }
  .tarjeta {
    border: 2px solid var(--rejilla);
    background: var(--panel);
    padding: 0.9rem 1rem;
    display: grid;
    gap: 0.5rem;
    align-content: start;
    box-shadow: 4px 4px 0 var(--sombra);
  }
  .tarjeta a {
    display: grid;
    gap: 0.4rem;
    text-decoration: none;
    color: var(--texto);
    font-weight: 700;
  }
  .tarjeta a:hover .titulo {
    text-decoration: underline;
  }
  .tarjeta p {
    margin: 0;
    color: var(--tenue);
    font-size: 0.9rem;
  }
  .pronto {
    opacity: 0.7;
  }
  .numero {
    font-family: var(--fuente-pixel);
    font-size: 0.65rem;
    color: var(--acento-2);
  }
  .estado {
    font-size: 0.8rem;
    color: var(--tenue);
  }
</style>
