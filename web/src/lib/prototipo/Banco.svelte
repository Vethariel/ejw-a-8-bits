<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { urlVoz } from '#lib/voz/url.ts';
  import { audioTaller } from './audio';
  import Cuerda from './Cuerda.svelte';
  import Dialogo from './Dialogo.svelte';
  import type { Momento, Paso } from './pasos';
  import Lienzo from './Lienzo.svelte';
  import type { Pincel } from './pixel';
  import { dibujarStereo, type Mirada, type Ojos, type Pose } from './stereo';
  import { dibujarBanco, type EstadoBanco } from './taller';

  // El banco de M0-E01, «La consola muda», guiado por su guion real: los
  // pasos salen de docs/guion/m0/M0-E01.md y de su puesta en escena.
  let { pasos: PASOS, onfin }: { pasos: Paso[]; onfin: () => void } = $props();

  // svelte-ignore state_referenced_locally
  const INDICES_MARCA = PASOS.flatMap((p, i) => (p.t === 'marca' ? [i] : []));

  const inicial = (): EstadoBanco => ({ tela: true, tapa: false, placa: false, foco: null });
  let escena = $state(inicial());
  let pose = $state<Pose>('quieto');
  let ojos = $state<Ojos>('normal');
  let mirada = $state<Mirada>('frente');
  let cambio = 0;
  let mejillas = $state(false);

  // Los ojos siguen la línea: cada cambio parpadea al entrar.
  function mirar(o?: Ojos, m?: Mirada, mej?: boolean) {
    if (o && o !== ojos) {
      ojos = o;
      cambio = performance.now();
    }
    if (m) mirada = m;
    if (mej !== undefined) mejillas = mej;
  }

  // Cambios pendientes dentro de la línea actual, según su avance.
  let momentos: Momento[] = [];
  let lineaActual: Extract<Paso, { t: 'dialogo' }> | null = null;
  const prepararLinea = (l: Extract<Paso, { t: 'dialogo' }>) => {
    lineaActual = l;
    mirar(l.ojos, l.mira);
    momentos = [...(l.momentos ?? [])].sort((a, b) => a.en - b.en);
  };
  let inicioLinea = 0;
  let duracionEstimada = 0;
  let progresoCongelado = 0;
  function terminarLinea() {
    hablando = false;
    for (const m of momentos) mirar(m.ojos, m.mira, m.mejillas);
    momentos = [];
  }
  function progresoLinea(ahora: number): number {
    const voz = audioTaller.progresoVoz();
    if (hablando && voz !== null) return voz;
    if (pausado) return progresoCongelado;
    return Math.min(1, (ahora - inicioLinea) / duracionEstimada);
  }

  let i = 0;
  let idDialogo = $state('');
  let texto = $state('');
  let esperando = $state(false);
  let hablando = $state(false);
  let pausado = $state(false);
  let pidiendo = $state(false);
  let anotacion = $state<string | null>(null);
  let seccion = $state(0);
  let visitadas = $state(new Set<number>([0]));
  let terminado = $state(false);
  let voz = $state(audioTaller.vozActiva);

  // Temporizador que respeta la pausa.
  let temporizador: { id: number; fn: () => void; fin: number; restante: number } | null = null;
  function programar(ms: number, fn: () => void) {
    cancelar();
    temporizador = { id: window.setTimeout(() => ((temporizador = null), fn()), ms), fn, fin: performance.now() + ms, restante: ms };
  }
  function cancelar() {
    if (temporizador) clearTimeout(temporizador.id);
    temporizador = null;
  }

  function aplicar(paso: Paso, silencioso = false) {
    switch (paso.t) {
      case 'gesto':
        if (paso.pose) pose = paso.pose;
        mirar(paso.ojos, paso.mira, paso.mejillas);
        if (silencioso) for (const m of paso.momentos ?? []) mirar(m.ojos, m.mira, m.mejillas);
        break;
      case 'dialogo':
        // Al saltar a una banderita, cada línea pasada deja los ojos como terminó.
        if (silencioso) {
          mirar(paso.ojos, paso.mira);
          for (const m of paso.momentos ?? []) mirar(m.ojos, m.mira, m.mejillas);
        }
        break;
      case 'accion':
        // Efectos del escenario del banco (puesta en escena de M0-E01).
        if (paso.que === 'quitar-tela') escena.tela = false;
        else if (paso.que === 'abrir-tapa') escena.tapa = true;
        if (!silencioso) audioTaller.clic();
        break;
      case 'mostrar':
        escena.placa = paso.que === 'placa';
        escena.foco = paso.que === 'tablero' || paso.que === 'foto' ? paso.que : null;
        if (paso.que !== 'placa') anotacion = null;
        break;
      case 'anotar':
        anotacion = paso.texto;
        break;
      case 'marca':
        // Al cerrar una sección se apaga el foco de lo mostrado.
        escena.foco = null;
        break;
    }
  }

  function ejecutar() {
    while (i < PASOS.length) {
      const paso = PASOS[i++];
      aplicar(paso);
      switch (paso.t) {
        case 'dialogo':
          prepararLinea(paso);
          decir(paso);
          return;
        case 'gesto': {
          esperando = false;
          // Un gesto con cambios en el camino dura un poco más, para verlos.
          const dura = paso.momentos?.length ? 1200 : 500;
          momentos = [...(paso.momentos ?? [])].sort((a, b) => a.en - b.en);
          inicioLinea = performance.now();
          duracionEstimada = dura;
          programar(dura, ejecutar);
          return;
        }
        case 'accion':
          programar(400, ejecutar);
          return;
        case 'pedir':
          esperando = false;
          pidiendo = true;
          return;
        case 'pausa':
          esperando = false;
          programar(paso.s * 1000, ejecutar);
          return;
        case 'marca': {
          const k = INDICES_MARCA.indexOf(i - 1) + 1;
          seccion = Math.min(k, INDICES_MARCA.length - 1);
          visitadas = new Set([...visitadas, seccion]);
          break;
        }
      }
    }
    terminado = true;
    esperando = false;
  }

  function decir(paso: Extract<Paso, { t: 'dialogo' }>) {
    const id = paso.id;
    idDialogo = id;
    texto = paso.texto;
    esperando = true;
    inicioLinea = performance.now();
    duracionEstimada = Math.max(1800, texto.length * 62);
    // Si el paso siguiente pide una acción, el indicador sale con la frase
    // que la pide («Anda, destápalo tú»), como en Ponder.
    if (PASOS[i]?.t === 'pedir') {
      i++;
      esperando = false;
      pidiendo = true;
    }
    hablando = false;
    if (voz) {
      hablando = true;
      audioTaller.hablar(urlVoz(id), terminarLinea);
    }
  }

  function avanzar() {
    if (pausado || pidiendo || terminado || !esperando) return;
    audioTaller.callar();
    hablando = false;
    esperando = false;
    for (const m of momentos) mirar(m.ojos, m.mira, m.mejillas);
    momentos = [];
    ejecutar();
  }

  function destapar() {
    if (!pidiendo || pausado) return;
    pidiendo = false;
    ejecutar();
  }

  function alternarPausa() {
    if (terminado) return;
    pausado = !pausado;
    if (pausado) {
      progresoCongelado = progresoLinea(performance.now());
      audioTaller.pausarVoz();
      if (temporizador) {
        clearTimeout(temporizador.id);
        temporizador.restante = Math.max(0, temporizador.fin - performance.now());
      }
    } else {
      inicioLinea = performance.now() - progresoCongelado * duracionEstimada;
      if (hablando) audioTaller.reanudarVoz();
      if (temporizador) {
        const { fn, restante } = temporizador;
        programar(restante, fn);
      }
    }
  }

  function repetir() {
    if (!idDialogo || pausado || !voz) return;
    if (lineaActual) prepararLinea(lineaActual);
    inicioLinea = performance.now();
    hablando = true;
    audioTaller.hablar(urlVoz(idDialogo), terminarLinea);
  }

  function irA(k: number) {
    cancelar();
    audioTaller.callar();
    audioTaller.clic(true);
    escena = inicial();
    pose = 'quieto';
    ojos = 'normal';
    mirada = 'frente';
    momentos = [];
    mejillas = false;
    anotacion = null;
    pidiendo = false;
    pausado = false;
    terminado = false;
    hablando = false;
    texto = '';
    const desde = k === 0 ? 0 : INDICES_MARCA[k - 1] + 1;
    for (let j = 0; j < desde; j++) aplicar(PASOS[j], true);
    i = desde;
    seccion = k;
    visitadas = new Set([...visitadas, k]);
    ejecutar();
  }

  function alternarVoz() {
    voz = !voz;
    audioTaller.vozActiva = voz;
    if (!voz) {
      audioTaller.callar();
      hablando = false;
    }
  }

  function teclado(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest('[role="slider"]')) return;
    switch (e.key) {
      case 'Enter':
        if (e.target instanceof HTMLButtonElement && !e.target.closest('.dialogo')) return;
        e.preventDefault();
        avanzar();
        break;
      case ' ':
        e.preventDefault();
        alternarPausa();
        break;
      case 'r':
      case 'R':
        repetir();
        break;
      case 'ArrowRight':
        e.preventDefault();
        irA(Math.min(seccion + 1, INDICES_MARCA.length - 1));
        break;
      case 'ArrowLeft':
        e.preventDefault();
        irA(Math.max(seccion - 1, 0));
        break;
      case 'm':
      case 'M':
        audioTaller.alternarSilencio();
        break;
    }
  }

  onMount(() => ejecutar());
  onDestroy(() => {
    cancelar();
    audioTaller.callar();
  });

  function dibujar(p: Pincel, t: number) {
    if (momentos.length && !pausado) {
      const avance = progresoLinea(t);
      while (momentos.length && momentos[0].en <= avance) {
        const m = momentos.shift()!;
        mirar(m.ojos, m.mira, m.mejillas);
      }
    }
    dibujarBanco(p, escena);
    dibujarStereo(p, 100, 117, { pose, ojos, mirada, cambio, mejillas, hablando: hablando && !pausado, t: pausado ? 0 : t });
  }

  // Lo que se identifica en pausa (Ponder: pausar e identificar).
  const COSAS = [
    { nombre: 'Stereo, el robot del taller', x: 400, y: 468, w: 170, h: 252 },
    { nombre: 'El televisor de pruebas y su parlante', x: 64, y: 264, w: 320, h: 224 },
    { nombre: 'La nota de la fábrica', x: 672, y: 128, w: 160, h: 184 },
    { nombre: 'Una foto descolorida de la consola anterior', x: 864, y: 152, w: 152, h: 128 },
    { nombre: 'La EJW-8, la consola nueva', x: 944, y: 424, w: 240, h: 88 },
    { nombre: 'El osciloscopio y el analizador, apagados', x: 1224, y: 400, w: 288, h: 112 },
    { nombre: 'El cable del suelo (cuidado: ya hizo tropezar a Stereo)', x: 240, y: 700, w: 340, h: 70 },
  ];
  let senalada = $state<string | null>(null);
</script>

<svelte:window onkeydown={teclado} />

<div class="banco" class:pausado>
  <Lienzo {dibujar} />

  <Cuerda
    marcas={INDICES_MARCA.map((idx, k) => ({ nombre: (PASOS[idx] as { nombre: string }).nombre, pasada: visitadas.has(k) }))}
    actual={seccion}
    onir={irA}
  />

  {#if pidiendo}
    <button type="button" class="tela" onclick={destapar} aria-label="Destapar la consola">
      <span class="indicador" aria-hidden="true">▼</span>
      <span class="papelito pista">Clic en la tela</span>
    </button>
  {/if}

  {#if anotacion}
    <div class="anotacion">
      <span class="linea"></span>
      <span class="papelito rotulo">{anotacion}</span>
    </div>
  {/if}

  {#if pausado}
    {#each COSAS as c (c.nombre)}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="cosa"
        style:left="{c.x}px"
        style:top="{c.y}px"
        style:width="{c.w}px"
        style:height="{c.h}px"
        onpointerenter={() => (senalada = c.nombre)}
        onpointerleave={() => (senalada = null)}
      ></div>
    {/each}
    <div class="aviso-pausa placa">Stereo se congeló · pasa el cursor por el taller</div>
    {#if senalada}
      <div class="identifica papelito">{senalada}</div>
    {/if}
  {/if}

  <Dialogo
    {texto}
    {esperando}
    {hablando}
    {pausado}
    {voz}
    onavanzar={avanzar}
    onvoz={alternarVoz}
  />

  {#if terminado}
    <div class="fin papel-laton escalon">
      <p>Fin de M0-E01. Sigue en M0-E02, «El parlante de pruebas».</p>
      <button type="button" class="boton-laton" onclick={onfin}>Ver la primera mesa</button>
    </div>
  {/if}
</div>

<style>
  .banco {
    position: absolute;
    inset: 0;
  }
  .pausado :global(canvas) {
    filter: saturate(0.55) brightness(0.9);
  }
  .tela {
    position: absolute;
    left: 944px;
    top: 424px;
    width: 240px;
    height: 88px;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .indicador {
    position: absolute;
    left: 50%;
    top: -64px;
    transform: translateX(-50%);
    font-size: 36px;
    color: var(--t-ambar-claro);
    text-shadow:
      3px 3px 0 #2a1a10,
      0 0 12px var(--t-ambar);
    animation: rebote 0.8s steps(2) infinite;
  }
  .pista {
    position: absolute;
    left: 50%;
    top: -112px;
    transform: translateX(-50%) rotate(-2deg);
    padding: 4px 10px;
    font-size: 16px;
    white-space: nowrap;
  }
  @keyframes rebote {
    50% {
      transform: translate(-50%, 8px);
    }
  }
  .anotacion .linea {
    position: absolute;
    left: 1302px;
    top: 306px;
    width: 4px;
    height: 104px;
    background: var(--t-ambar-claro);
    box-shadow: 0 0 0 2px #2a1a10;
  }
  .anotacion .rotulo {
    position: absolute;
    left: 1220px;
    top: 410px;
    padding: 4px 12px;
    font-size: 18px;
    font-weight: 700;
  }
  .cosa {
    position: absolute;
    cursor: help;
  }
  .cosa:hover {
    outline: 4px dashed var(--t-ambar-claro);
    outline-offset: 2px;
  }
  .aviso-pausa {
    position: absolute;
    left: 50%;
    top: 150px;
    transform: translateX(-50%);
  }
  .identifica {
    position: absolute;
    left: 50%;
    top: 192px;
    transform: translateX(-50%);
    padding: 6px 14px;
    font-size: 20px;
    font-weight: 700;
  }
  .fin {
    position: absolute;
    left: 50%;
    top: 300px;
    transform: translateX(-50%);
    padding: 36px 40px 32px;
    text-align: center;
    font-size: 22px;
  }
  .fin p {
    margin: 0 0 20px;
  }
</style>
