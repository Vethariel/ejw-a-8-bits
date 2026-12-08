<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { audioTaller } from './audio';
  import { DURACION_PASO, FILAS, largoDe, muestrasCancion, notaEn, PARTITURAS, PASOS, type EstadoEditor, type Nota, type Voz } from './cancion';
  import Parlante from './Parlante.svelte';
  import Esquema from './Esquema.svelte';

  // La tabla del editor de partituras, con el tecladito de pruebas enganchado
  // (M0-E13): tres filas (melodía, bajo y percusión), una cuadrícula corta que
  // vuelve a empezar, los dos caminos de {cancion} y la vista previa en bucle.
  // Un clic pone una nota y otro la quita.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoEditor } = $props();

  const VOCES: Voz[] = ['melodia', 'bajo', 'percusion'];
  let sonando = $state(false);
  let paso = $state<number | null>(null);

  /** La nota que ocupa esa celda (la empieza o la sigue), si hay. */
  const en = (n: Nota) => notaEn(estado.cancion.notas, n.voz, n.fila, n.paso);

  function avisarPrimeras() {
    const c = estado.cancion;
    if (c.camino === 'escrita' && c.notas.filter((n) => n.voz === 'melodia').length >= 3) onaccion('editor.primeras');
    if (c.camino === 'sugerida' && c.partitura) onaccion('editor.primeras');
  }

  /** Con el teclado (Intro o Espacio sobre una celda): pone una nota de un paso, o quita la que hay. */
  function alternar(n: Nota) {
    const c = estado.cancion;
    const hay = en(n);
    c.notas = hay ? c.notas.filter((m) => m !== hay) : [...c.notas, { ...n, largo: 1 }];
    cambio();
  }
  function cambio() {
    if (sonando) volverATocar();
    avisarPrimeras();
  }

  // ── Con el ratón (M0-E13-13): un clic pone una nota; arrastrándola, se mueve
  // o, desde el borde derecho de su final, se alarga; un clic sobre ella la borra.
  type Arrastre = { modo: 'mover' | 'alargar'; indice: number; agarre: number; movido: boolean; nueva: boolean };
  let arrastre: Arrastre | null = null;

  function celdaBajo(e: PointerEvent, voz: Voz): { fila: number; paso: number } | null {
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('.celda');
    if (!el || el.dataset.voz !== voz) return null;
    return { fila: Number(el.dataset.fila), paso: Number(el.dataset.paso) };
  }

  function agarrar(e: PointerEvent, n: Nota) {
    if (e.button !== 0) return;
    e.preventDefault();
    const c = estado.cancion;
    let indice = c.notas.findIndex((m) => m === en(n));
    let modo: Arrastre['modo'] = 'mover';
    let nueva = false;
    if (indice < 0) {
      // Una nota nueva: arrastrando a la derecha, se alarga mientras se pone.
      c.notas = [...c.notas, { ...n, largo: 1 }];
      indice = c.notas.length - 1;
      modo = 'alargar';
      nueva = true;
      audioTaller.clic(true);
    } else {
      const nota = c.notas[indice];
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const final = n.paso === nota.paso + largoDe(nota) - 1;
      if (n.voz !== 'percusion' && final && (e.clientX - r.left) / r.width > 0.55) modo = 'alargar';
    }
    arrastre = { modo, indice, agarre: n.paso - c.notas[indice].paso, movido: false, nueva };
    const mover = (ev: PointerEvent) => arrastrar(ev, n.voz);
    const soltar = () => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', soltar);
      if (arrastre && !arrastre.movido && !arrastre.nueva) {
        // Un clic sin arrastrar sobre una nota la borra.
        audioTaller.clic(true);
        const quitar = estado.cancion.notas[arrastre.indice];
        estado.cancion.notas = estado.cancion.notas.filter((m) => m !== quitar);
      }
      arrastre = null;
      cambio();
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
  }

  function arrastrar(e: PointerEvent, voz: Voz) {
    if (!arrastre) return;
    const celda = celdaBajo(e, voz);
    if (!celda) return;
    const notas = [...estado.cancion.notas];
    const nota = { ...notas[arrastre.indice] };
    if (arrastre.modo === 'alargar') {
      const largo = Math.max(1, Math.min(PASOS - nota.paso, celda.paso - nota.paso + 1));
      if (largo === largoDe(nota)) return;
      nota.largo = largo;
    } else {
      const paso = Math.max(0, Math.min(PASOS - largoDe(nota), celda.paso - arrastre.agarre));
      if (paso === nota.paso && celda.fila === nota.fila) return;
      nota.paso = paso;
      nota.fila = celda.fila;
    }
    notas[arrastre.indice] = nota;
    estado.cancion.notas = notas;
    arrastre.movido = true;
  }

  function elegirCamino(camino: 'escrita' | 'sugerida') {
    audioTaller.clic(true);
    estado.cancion.camino = camino;
    if (camino === 'escrita' && estado.cancion.partitura) {
      // Empezar de cero.
      estado.cancion.partitura = null;
      estado.cancion.notas = [];
    }
    onaccion('editor.camino');
  }

  function elegirPartitura(id: string) {
    audioTaller.clic(true);
    const p = PARTITURAS.find((x) => x.id === id);
    if (!p) return;
    estado.cancion.partitura = id;
    estado.cancion.notas = p.notas.map((n) => ({ ...n }));
    if (sonando) volverATocar();
    avisarPrimeras();
  }

  function volverATocar() {
    const p = audioTaller.progresoVentana() ?? 0;
    audioTaller.tocarBucle(muestrasCancion(estado.cancion.notas, audioTaller.frecuenciaMuestreo), p);
  }

  /** La EJW-8 lee {cancion}, pero sin chip no suena nada (M0-E15-06). */
  function tocarEjw() {
    audioTaller.clic(true);
    estado.leyendo = estado.leyendo ? null : performance.now();
    onaccion('ejw8.tocar');
  }
  let pasoLeido = $state<number | null>(null);

  /** Cargar {cancion} en la EJW-8 (M0-E14-69): la consola no hace nada. */
  function cargar() {
    audioTaller.clic(true);
    estado.cargada = true;
    onaccion('editor.cargar');
  }

  function tocar() {
    if (audioTaller.enBucle) audioTaller.pararVentana();
    else {
      audioTaller.pararTono();
      audioTaller.tocarBucle(muestrasCancion(estado.cancion.notas, audioTaller.frecuenciaMuestreo));
    }
    onaccion('teclado.tocar');
  }

  let raf = 0;
  onMount(() => {
    const leer = () => {
      sonando = audioTaller.enBucle;
      const p = audioTaller.progresoVentana();
      paso = sonando && p !== null ? Math.floor(p * PASOS) : null;
      pasoLeido = estado.leyendo ? Math.floor(((performance.now() - estado.leyendo) / 1000 / DURACION_PASO) % PASOS) : null;
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    audioTaller.pararVentana();
  });

  const ALTO_FILA = 13;
  const ANCHO_PASO = 36;
</script>

<Esquema {estado} {onaccion} />

{#if estado.editor && estado.esquema}
  <!-- La tabla, plegada a un lado mientras el plano ocupa el banco (M0-E14). -->
  <div class="tabla plegada papel-laton">
    <span class="placa">PARTITURA</span>
    <span class="resumen">{estado.cancion.notas.length} notas</span>
    {#if estado.cargable}
      <button type="button" class="boton-laton" data-ancla="editor.cargar" disabled={!!estado.cargada} onclick={cargar}>Cargar en la EJW-8</button>
    {/if}
    {#if estado.cargada}<span class="cargada">cargada en la EJW-8</span>{/if}
    {#if estado.leyendo}
      <!-- La consola la lee en silencio: una rayita recorre las tres filas (M0-E15-07). -->
      <div class="lectura" aria-hidden="true">
        {#each estado.cancion.notas as n (`${n.voz}${n.fila}${n.paso}`)}
          <span class="punto" class:encendido={pasoLeido !== null && pasoLeido >= n.paso && pasoLeido < n.paso + largoDe(n)} style:width="{(largoDe(n) / PASOS) * 100}%" style:left="{(n.paso / PASOS) * 100}%" style:top="{n.voz === 'melodia' ? 2 + (11 - n.fila) * 1.6 : n.voz === 'bajo' ? 24 + (6 - n.fila) * 1.6 : 38 + n.fila * 3}px"></span>
        {/each}
        <span class="rayita-lectura" style:left="{((pasoLeido ?? 0) / PASOS) * 100}%"></span>
      </div>
    {/if}
  </div>
{:else if estado.editor}
  <div class="tabla papel-laton">
    <div class="cabecera">
      <span class="placa">PARTITURA</span>
      <div class="caminos" data-ancla="editor.camino" data-lado="abajo">
        <button type="button" class="boton-laton" aria-pressed={estado.cancion.camino === 'escrita'} onclick={() => elegirCamino('escrita')}>Escribir la mía</button>
        <button type="button" class="boton-laton" aria-pressed={estado.cancion.camino === 'sugerida'} onclick={() => elegirCamino('sugerida')}>Elegir una partitura sugerida</button>
      </div>
    </div>

    {#if estado.cancion.camino === 'sugerida'}
      <!-- El cajoncito «partituras»: título, compositor y época; todas de dominio público. -->
      <div class="cajoncito" data-ancla={estado.cancion.partitura ? 'editor.cajoncito' : 'editor.primeras'} data-lado="der">
        {#each PARTITURAS as p (p.id)}
          <button type="button" class="partitura" aria-pressed={estado.cancion.partitura === p.id} onclick={() => elegirPartitura(p.id)}>
            <strong>{p.titulo}</strong><span>{p.autor}</span>
          </button>
        {/each}
      </div>
    {/if}

    <div class="cuadricula" data-ancla="editor.filas" data-lado="izq">
      {#each VOCES as voz (voz)}
        {@const filas = FILAS[voz]}
        <div
          class="voz"
          data-ancla={voz === 'melodia' && estado.cancion.camino === 'escrita' ? 'editor.primeras' : undefined}
          data-lado="der"
        >
          <span class="nombre">{filas.nombre}</span>
          <div class="rejilla" style:grid-template-columns="34px repeat({PASOS}, {ANCHO_PASO}px)" style:grid-auto-rows="{ALTO_FILA}px">
            {#each [...filas.midi.keys()].reverse() as fila (fila)}
              <span class="rotulo" data-ancla={voz === 'melodia' && fila === filas.midi.length - 1 ? 'editor.altura' : undefined} data-lado="izq">{filas.rotulos[fila]}</span>
              {#each { length: PASOS } as _, k (k)}
                {@const n = { voz, fila, paso: k }}
                {@const ocupa = en(n)}
                <button
                  type="button"
                  class="celda"
                  class:tiempo={k % 4 === 0}
                  class:puesta={!!ocupa}
                  class:cabeza={ocupa?.paso === k}
                  class:cola={!!ocupa && ocupa.paso + largoDe(ocupa) - 1 === k && largoDe(ocupa) > 1}
                  class:alargable={!!ocupa && voz !== 'percusion' && ocupa.paso + largoDe(ocupa) - 1 === k}
                  class:suena={paso === k && !!ocupa}
                  class:columna={paso === k}
                  data-voz={voz}
                  data-fila={fila}
                  data-paso={k}
                  aria-label="{filas.nombre}, {filas.rotulos[fila]}, paso {k + 1}"
                  aria-pressed={!!ocupa}
                  onpointerdown={(e) => agarrar(e, n)}
                  onclick={(e) => e.detail === 0 && alternar(n)}
                ></button>
              {/each}
            {/each}
          </div>
        </div>
      {/each}
      <span class="vuelta" title="Al final, vuelve a empezar">↺</span>
    </div>
  </div>

  <!-- El tecladito de pruebas, enganchado en el costado de la tabla. -->
  <div class="tecladito">
    <span class="teclas"></span>
    <button type="button" class="boton-laton" data-ancla="teclado.tocar" aria-pressed={sonando} onclick={tocar}>
      <span class="lucecita ambar" class:encendida={sonando}></span>{sonando ? 'PARAR' : 'TOCAR'}
    </button>
  </div>
{/if}

{#if estado.girada}
  <!-- El botón de tocar de la EJW-8, que todavía no había pulsado nadie (M0-E14-71). -->
  <button type="button" class="boton-ejw" data-ancla="ejw8.tocar" aria-pressed={!!estado.leyendo} onclick={tocarEjw}>
    <span class="lucecita ambar" class:encendida={!!estado.leyendo}></span>▶
  </button>
{/if}

{#if estado.tira}
  <!-- La tira impresa, clavada en el tablero junto a la nota de la fábrica (M0-E13-49). -->
  <div class="tira" title="La partitura impresa en pixelitos">
    {#each estado.cancion.notas.filter((n) => n.voz !== 'percusion') as n (`${n.voz}${n.fila}${n.paso}`)}
      <span style:width="{7 * (n.largo ?? 1) - 2}px" style:left="{n.paso * 7 + 4}px" style:top="{n.voz === 'melodia' ? 34 - n.fila * 2 : 52 - n.fila * 2}px"></span>
    {/each}
  </div>
{/if}

<div class="parlante">
  <Parlante {onaccion} />
</div>

<style>
  .tabla {
    position: absolute;
    left: 596px;
    top: 104px;
    width: 724px;
    padding: 12px 16px 14px;
    display: grid;
    gap: 8px;
    z-index: 2;
  }
  .tabla.plegada {
    left: 1250px;
    top: 560px;
    width: 300px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .lectura {
    position: relative;
    width: 100%;
    height: 46px;
    background: #1f2b26;
  }
  .punto {
    position: absolute;
    width: 12px;
    height: 2px;
    background: #3ee0d0;
  }
  .punto.encendido {
    background: #ffd23f;
  }
  .rayita-lectura {
    position: absolute;
    top: 0;
    width: 2px;
    height: 46px;
    background: #ff5ca8;
  }
  .boton-ejw {
    position: absolute;
    left: 1030px;
    top: 470px;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border: 0;
    background: #3a2a1c;
    color: #e8e6f5;
    box-shadow: 0 0 0 3px #c9a03a;
    font-size: 14px;
    cursor: pointer;
    z-index: 4;
  }
  .resumen {
    font-size: 14px;
  }
  .cargada {
    font-size: 14px;
    font-weight: 700;
  }
  .cabecera {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .caminos {
    display: flex;
    gap: 8px;
  }
  .caminos button {
    font-size: 9px;
    padding: 6px 10px;
  }
  .caminos button[aria-pressed='true'] {
    box-shadow:
      0 0 0 3px #ffd23f,
      0 0 8px #ffd23f;
  }
  .cajoncito {
    display: flex;
    gap: 6px;
  }
  .partitura {
    flex: 1;
    display: grid;
    padding: 4px 8px;
    border: 0;
    background: rgb(196 176 136 / 0.4);
    color: var(--t-tinta);
    font: inherit;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
  }
  .partitura[aria-pressed='true'] {
    background: #ffd23f;
  }
  .partitura span {
    font-size: 11px;
    opacity: 0.8;
  }
  .cuadricula {
    position: relative;
    display: grid;
    gap: 6px;
  }
  .voz {
    display: grid;
    grid-template-columns: 74px auto;
    align-items: start;
  }
  .nombre {
    font-family: var(--fuente-pixel);
    font-size: 8px;
    line-height: 1.6;
    padding-top: 2px;
  }
  .rejilla {
    display: grid;
    background: #1f2b26;
    box-shadow: 0 0 0 2px #2a1a10;
  }
  .rotulo {
    font-size: 10px;
    color: #e8e6f5;
    padding-left: 3px;
    line-height: 13px;
  }
  .celda {
    border: 0;
    border-left: 1px solid #2f3e37;
    border-top: 1px solid #2f3e37;
    background: transparent;
    padding: 0;
    cursor: pointer;
  }
  .celda.tiempo {
    border-left-color: #4a5e55;
  }
  .celda.columna {
    background: rgb(255 92 168 / 0.18);
  }
  .celda.puesta {
    background: #3ee0d0;
  }
  .celda.puesta:not(.cabeza) {
    border-left-color: #3ee0d0;
  }
  .celda.alargable {
    box-shadow: inset -3px 0 0 #1f8a80;
    cursor: ew-resize;
  }
  .celda.puesta {
    cursor: grab;
  }
  .celda.suena {
    background: #ffd23f;
  }
  .vuelta {
    position: absolute;
    right: -14px;
    top: 40%;
    font-size: 18px;
    color: var(--t-ambar-claro);
  }
  .tecladito {
    position: absolute;
    left: 1340px;
    top: 230px;
    display: grid;
    gap: 6px;
    justify-items: center;
    z-index: 2;
  }
  .teclas {
    width: 120px;
    height: 40px;
    background: repeating-linear-gradient(90deg, #efe2bd 0 13px, #2a1a10 13px 15px);
    box-shadow: 0 0 0 3px #c9a03a;
  }
  .tira {
    position: absolute;
    left: 452px;
    top: 132px;
    width: 120px;
    height: 64px;
    background: #efe2bd;
    box-shadow:
      0 0 0 2px #2a1a10,
      3px 4px 0 1px rgb(0 0 0 / 0.3);
    transform: rotate(-4deg);
    z-index: 1;
  }
  .tira span {
    position: absolute;
    width: 5px;
    height: 2px;
    background: #2a1a10;
  }
  .parlante {
    position: absolute;
    left: 64px;
    top: 520px;
    width: 264px;
    transform: scale(0.8);
    transform-origin: 0 0;
  }
</style>
