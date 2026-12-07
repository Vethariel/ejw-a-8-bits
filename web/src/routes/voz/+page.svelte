<script lang="ts">
  import { asset } from '$app/paths';
  import { LINEAS_VOZ } from '#lib/voz/lineas.ts';

  // Escucha de revisión de la voz de Stereo: cada línea del guion con su audio.
  // Nada suena hasta que se pulsa ▶, y solo suena una línea a la vez.
  let version = $state<'stereo' | 'original'>('stereo');

  const escenas = [...new Set(LINEAS_VOZ.map((l) => l.escena))];

  function soloUna(evento: Event) {
    for (const audio of document.querySelectorAll<HTMLAudioElement>('audio.linea')) {
      if (audio !== evento.currentTarget) audio.pause();
    }
  }

  function siguiente(evento: Event) {
    const todos = [...document.querySelectorAll<HTMLAudioElement>('audio.linea')];
    const i = todos.indexOf(evento.currentTarget as HTMLAudioElement);
    if (seguidas && i >= 0 && i + 1 < todos.length) todos[i + 1].play();
  }

  let seguidas = $state(false);
</script>

<svelte:head>
  <title>Voz de Stereo · e^jω a 8 bits</title>
</svelte:head>

<div class="voz">
  <h1>Voz de Stereo</h1>
  <p>
    Escucha de revisión: cada línea del guion con su audio. Voz generada con ElevenLabs (Matheus,
    <code>eleven_v4</code>); la versión «Stereo» lleva el filtro de robot del parlantito del pecho.
  </p>

  <div class="controles" role="group" aria-label="Versión de la voz">
    <label><input type="radio" bind:group={version} value="stereo" /> Stereo (con filtro)</label>
    <label><input type="radio" bind:group={version} value="original" /> Original</label>
    <label><input type="checkbox" bind:checked={seguidas} /> Seguir con la siguiente al terminar</label>
  </div>

  {#each escenas as escena (escena)}
    <section>
      <h2>{escena}</h2>
      <ol>
        {#each LINEAS_VOZ.filter((l) => l.escena === escena) as linea (linea.id)}
          <li>
            <span class="id">{linea.id.slice(-2)}</span>
            <span class="texto">{linea.texto}</span>
            {#key version}
              <audio
                class="linea"
                controls
                preload="none"
                src={asset(`/voz/${version}/${linea.id}.mp3`)}
                onplay={soloUna}
                onended={siguiente}
              ></audio>
            {/key}
          </li>
        {/each}
      </ol>
    </section>
  {/each}
</div>

<style>
  .voz {
    max-width: 70rem;
    margin: 0 auto;
    padding: 1.5rem;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin: 1rem 0 2rem;
  }
  ol {
    list-style: none;
    padding: 0;
  }
  li {
    display: grid;
    grid-template-columns: 2.5rem 1fr 18rem;
    gap: 1rem;
    align-items: center;
    padding: 0.4rem 0;
    border-bottom: 1px solid color-mix(in srgb, currentColor 15%, transparent);
  }
  .id {
    font-family: monospace;
    opacity: 0.7;
  }
  audio {
    width: 100%;
  }
</style>
