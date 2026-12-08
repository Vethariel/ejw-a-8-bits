<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { audioTaller, PERILLA_MIN_DB } from './audio';
  import Perilla from './Perilla.svelte';

  // El panel del parlante del televisor de pruebas (M0-E02): la barrita del
  // medidor, la lucecita del limitador, la perilla de volumen, el tono de
  // referencia y el botón de silencio. Cada parte es un ancla del guion
  // (data-ancla), para que las escenas le apunten.
  let {
    conReferencia = true,
    onaccion,
  }: {
    /** Si muestra el botón del tono de referencia. */
    conReferencia?: boolean;
    /** Avisa al motor de escenas qué ancla tocó el estudiante. */
    onaccion?: (ancla: string) => void;
  } = $props();

  let perilla = $state(audioTaller.perilla);
  let nivel = $state(-Infinity);
  let tope = $state(false);
  let referencia = $state(false);
  let rayita = $state<number | null>(null);
  let marca = $state<number | null>(null);
  let tapado = $state(false);
  let raf = 0;

  onMount(() => {
    const leer = () => {
      nivel = audioTaller.nivelDb();
      tope = audioTaller.limitando();
      referencia = audioTaller.fuente === 'referencia';
      perilla = audioTaller.perilla;
      rayita = audioTaller.rayitaDb;
      marca = audioTaller.marcaDb;
      tapado = audioTaller.medidorTapado;
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => cancelAnimationFrame(raf));

  const SEGMENTOS = 16;
  const encendidos = $derived(Math.max(0, Math.min(SEGMENTOS, Math.round(((nivel + 48) / 48) * SEGMENTOS))));
  const lecturaVolumen = $derived(`${Math.round(PERILLA_MIN_DB * (1 - perilla))} dB`);

  function tono() {
    audioTaller.tonoReferencia();
    onaccion?.('parlante.tono_referencia');
  }
  function silencio() {
    audioTaller.callarParlante();
    onaccion?.('parlante.silencio');
  }
</script>

<div class="parlante">
  <span class="placa">PARLANTE</span>
  <div class="cuerpo">
    <div class="barrita fosforo" data-ancla="parlante.medidor" data-lado="izq" role="meter" aria-label="Nivel del parlante" aria-valuemin={-48} aria-valuemax={0} aria-valuenow={Math.max(-48, Math.round(nivel))}>
      {#each { length: SEGMENTOS } as _, k (k)}
        <span class="segmento" class:on={SEGMENTOS - k <= encendidos} class:alto={k < 3}></span>
      {/each}
      {#if rayita !== null}
        <!-- La rayita de referencia: el nivel de «antes» (M0-E07-53). -->
        <span class="rayita" data-ancla="parlante.medidor.rayita" data-lado="izq" style:bottom="{6 + Math.max(0, Math.min(1, (rayita + 48) / 48)) * (SEGMENTOS * 12 - 3)}px"></span>
      {/if}
      {#if marca !== null}
        <!-- Una marca de meta: «−10 dB» (M0-E08-78). -->
        <span class="rayita marca" data-ancla="parlante.medidor.marca" data-lado="izq" style:bottom="{6 + Math.max(0, Math.min(1, (marca + 48) / 48)) * (SEGMENTOS * 12 - 3)}px"></span>
      {/if}
      {#if tapado}
        <span class="trapito" title="Tapado con el trapito: hay que decidir de oído"></span>
      {/if}
      <span class="db">{Number.isFinite(nivel) && nivel > -60 ? `${Math.round(nivel)} dB` : '—'}</span>
    </div>
    <div class="controles">
      <span class="tope" data-ancla="parlante.limitador" data-lado="der"><span class="lucecita" class:encendida={tope}></span>LIMITADOR</span>
      <div data-ancla="parlante.volumen">
        <Perilla
          valor={perilla}
          etiqueta="VOLUMEN"
          lectura={lecturaVolumen}
          oncambio={(v) => {
            audioTaller.fijarPerilla(v);
            onaccion?.('parlante.volumen');
          }}
        />
      </div>
      {#if conReferencia}
        <button type="button" class="boton-laton" data-ancla="parlante.tono_referencia" aria-pressed={referencia} onclick={tono}>
          <span class="lucecita ambar" class:encendida={referencia}></span>REFERENCIA
        </button>
      {/if}
      <button type="button" class="boton-laton" data-ancla="parlante.silencio" onclick={silencio}>SILENCIO</button>
    </div>
  </div>
</div>

<style>
  .cuerpo {
    display: flex;
    gap: 18px;
    margin-top: 12px;
  }
  .barrita {
    position: relative;
    display: grid;
    gap: 3px;
    width: 52px;
    padding: 6px;
    align-self: flex-start;
  }
  .segmento {
    height: 9px;
    background: #2a2648;
  }
  .segmento.on {
    background: #3ee0d0;
    box-shadow: 0 0 6px rgb(62 224 208 / 0.6);
  }
  .segmento.alto.on {
    background: #ff8a3d;
    box-shadow: 0 0 6px rgb(255 138 61 / 0.6);
  }
  .rayita {
    position: absolute;
    left: -6px;
    right: -6px;
    height: 3px;
    background: #ffd23f;
    box-shadow: 0 0 0 1px #2a1a10;
  }
  .rayita.marca {
    background: #ff8a3d;
    height: 2px;
  }
  .trapito {
    position: absolute;
    inset: -8px -10px -34px;
    background: repeating-linear-gradient(45deg, #9a8a6a 0 6px, #8a7a5a 6px 12px);
    box-shadow: 0 0 0 2px #2a1a10;
    transform: rotate(-3deg);
    z-index: 2;
  }
  .db {
    position: absolute;
    left: 50%;
    bottom: -28px;
    transform: translateX(-50%);
    white-space: nowrap;
    font-size: 14px;
    font-weight: 700;
    color: #2a1a10;
  }
  .controles {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 10px;
  }
  .tope {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: var(--fuente-pixel);
    font-size: 9px;
    color: #2a1a10;
  }
</style>
