<script lang="ts">
  import { conMatematicas, numero } from '../matematicas';
  import { registrarRespuesta, respuestas } from '../estado/progreso';
  import { obtenerPaso, obtenerRecorrido } from '../leccion/recorrido.svelte';

  interface Opcion {
    texto: string;
    correcta?: boolean;
    /** Retroalimentación que explica la causa, no solo si acertó. */
    retro: string;
  }

  interface Numerica {
    valor: number;
    tolerancia: number;
    unidad?: string;
    retroCorrecta: string;
    retroIncorrecta: string;
  }

  interface Props {
    id: string;
    tipo: 'recuperar' | 'predecir' | 'explicar';
    pregunta: string;
    opciones?: Opcion[];
    numerica?: Numerica;
  }

  let { id, tipo, pregunta, opciones, numerica }: Props = $props();

  // Dentro de una lección, el reto cuenta para completar su paso.
  const recorrido = obtenerRecorrido();
  const paso = obtenerPaso();
  // svelte-ignore state_referenced_locally
  if (recorrido && paso !== undefined) recorrido.registrarReto(paso, id);

  const ETIQUETAS = {
    recuperar: 'Recuerda',
    predecir: 'Predice',
    explicar: 'Explica',
  } as const;

  const guardada = $derived($respuestas[id]);
  let eleccion = $state<number | null>(null);
  let valorNumerico = $state('');
  let reintentando = $state(false);

  // Mientras no se reintente, se muestra la respuesta guardada.
  const mostrada = $derived(reintentando ? null : guardada);

  function comprobar() {
    if (opciones && eleccion !== null) {
      registrarRespuesta(id, eleccion, opciones[eleccion].correcta === true);
    } else if (numerica) {
      const x = Number(valorNumerico.replace(',', '.'));
      if (!Number.isFinite(x)) return;
      registrarRespuesta(id, x, Math.abs(x - numerica.valor) <= numerica.tolerancia);
    }
    reintentando = false;
  }

  function reintentar() {
    eleccion = null;
    valorNumerico = '';
    reintentando = true;
  }

  const listo = $derived(opciones ? eleccion !== null : valorNumerico.trim() !== '');

  const retro = $derived.by(() => {
    if (!mostrada) return null;
    if (opciones && typeof mostrada.eleccion === 'number') {
      return opciones[mostrada.eleccion]?.retro ?? '';
    }
    if (numerica) return mostrada.correcta ? numerica.retroCorrecta : numerica.retroIncorrecta;
    return '';
  });
</script>

<section class="reto" data-tipo={tipo} data-reto={id} aria-labelledby="reto-{id}">
  <header>
    <span class="etiqueta">{ETIQUETAS[tipo]}</span>
    {#if guardada}<span class="hecho" title="Respondido">✓ respondido</span>{/if}
  </header>

  <p class="pregunta" id="reto-{id}">{@html conMatematicas(pregunta)}</p>

  {#if mostrada}
    {#if opciones && typeof mostrada.eleccion === 'number'}
      <p class="tu-respuesta">
        Tu respuesta: {@html conMatematicas(opciones[mostrada.eleccion]?.texto ?? '')}
      </p>
    {:else if numerica}
      <p class="tu-respuesta">
        Tu respuesta: {typeof mostrada.eleccion === 'number' ? numero(mostrada.eleccion, 2) : mostrada.eleccion}
        {numerica.unidad ?? ''}
      </p>
    {/if}
    <div class="retro" class:correcta={mostrada.correcta}>
      <strong>{mostrada.correcta ? 'Así es.' : 'No exactamente.'}</strong>
      {@html conMatematicas(retro ?? '')}
    </div>
    <button type="button" class="secundario" onclick={reintentar}>Intentar de nuevo</button>
  {:else}
    <form onsubmit={(e) => { e.preventDefault(); comprobar(); }}>
      {#if opciones}
        <fieldset>
          <legend class="sr-only">Opciones</legend>
          {#each opciones as opcion, i}
            <label class="opcion" class:elegida={eleccion === i}>
              <input type="radio" name="reto-{id}" value={i} bind:group={eleccion} />
              <span>{@html conMatematicas(opcion.texto)}</span>
            </label>
          {/each}
        </fieldset>
      {:else if numerica}
        <label class="numerica">
          <input type="text" inputmode="decimal" bind:value={valorNumerico} placeholder="Tu respuesta" />
          {#if numerica.unidad}<span>{numerica.unidad}</span>{/if}
        </label>
      {/if}
      <button type="submit" disabled={!listo}>Comprobar</button>
    </form>
  {/if}
</section>

<style>
  .reto {
    border: 2px solid var(--rejilla);
    background: var(--panel);
    padding: 0.7rem 1rem;
    margin: 0.9rem 0;
    box-shadow: 4px 4px 0 var(--sombra);
  }
  .reto[data-tipo='predecir'] { border-color: var(--acento-2); }
  .reto[data-tipo='recuperar'] { border-color: var(--acento-3); }
  .reto[data-tipo='explicar'] { border-color: var(--acento-1); }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.35rem;
  }
  button { padding: 0.3rem 0.75rem; font-size: 0.9rem; }
  .etiqueta {
    font-family: var(--fuente-pixel);
    font-size: 0.625rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  [data-tipo='predecir'] .etiqueta { color: var(--acento-2); }
  [data-tipo='recuperar'] .etiqueta { color: var(--acento-3); }
  [data-tipo='explicar'] .etiqueta { color: var(--acento-1); }
  .hecho { color: var(--tenue); font-size: 0.85rem; }
  .pregunta { font-weight: 700; margin: 0 0 0.5rem; }
  fieldset { border: 0; padding: 0; margin: 0 0 0.6rem; display: grid; gap: 0.15rem; }
  .opcion {
    display: flex;
    gap: 0.6rem;
    align-items: baseline;
    padding: 0.3rem 0.5rem;
    line-height: 1.4;
    border: 2px solid transparent;
    cursor: pointer;
  }
  .opcion:hover { border-color: var(--rejilla); }
  .opcion.elegida { border-color: var(--texto); background: var(--fondo); }
  .opcion input { accent-color: var(--acento-2); }
  .numerica { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.75rem; }
  .numerica input { width: 10rem; }
  .tu-respuesta { color: var(--tenue); margin: 0 0 0.5rem; }
  .retro {
    border-left: 4px solid var(--alerta);
    padding: 0.45rem 0.7rem;
    background: var(--fondo);
    margin-bottom: 0.6rem;
    line-height: 1.5;
  }
  .retro.correcta { border-left-color: var(--acento-4); }
</style>
