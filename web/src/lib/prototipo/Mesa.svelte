<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { audioTaller } from './audio';
  import Cuerda from './Cuerda.svelte';
  import Dialogo from './Dialogo.svelte';
  import Lienzo from './Lienzo.svelte';
  import Perilla from './Perilla.svelte';
  import type { Pincel } from './pixel';
  import { dibujarStereo, type Mirada, type Ojos } from './stereo';
  import type { Expresion, Momento } from './guion-m0e01';
  import { dibujarMesa } from './taller';

  // La primera mesa, en dos momentos de la historia (selector de revisión):
  // M0-E05, con la fase tapada por un papelito, y M0-E11, ya destapada y
  // con la etiqueta «¿Y se oye?» en la esquina del osciloscopio.
  let { momento }: { momento: 'M0-E05' | 'M0-E11' } = $props();

  const LINEAS: Record<string, ({ id: string; texto: string } & Expresion)[]> = {
    'M0-E05': [
      { id: 'M0-E05-07', ojos: 'estrellas', mira: 'der', momentos: [{ en: 0.6, ojos: 'brillantes' }], texto: '¡Mira este osciloscopio! Dibuja una señal, o sea, algo que cambia con el tiempo, como el sonido, mientras ocurre.' },
      { id: 'M0-E05-08', ojos: 'normal', mira: 'der', momentos: [{ en: 0.5, ojos: 'tierno' }], texto: 'Ahora la línea está plana porque no suena nada. Podría pasarme horas mirándola igual.' },
      { id: 'M0-E05-11', ojos: 'normal', mira: 'abajoDer', momentos: [{ en: 0.7, ojos: 'guino', mira: 'frente' }], texto: 'Esta cajita es el generador: fabrica sonidos de prueba. Tiene tres perillas; la del papelito la dejamos para después.' },
      { id: 'M0-E05-12', ojos: 'feliz', mira: 'frente', momentos: [{ en: 0.5, ojos: 'normal', mira: 'abajoDer' }], texto: 'Empecemos con un tono sencillo. Pulsa el botón del generador y mira la pantalla mientras lo oyes.' },
      { id: 'M0-E05-21', ojos: 'entornados', mira: 'der', texto: 'Fíjate en una sola subida con su bajada. Esa vuelta completa se repite una y otra vez, siempre igual.' },
      { id: 'M0-E05-24', ojos: 'normal', mira: 'frente', momentos: [{ en: 0.7, ojos: 'brillantes' }], texto: 'Cuántas vueltas da por segundo es su frecuencia, y se mide en hercios (Hz). Este tono da 220 vueltas por segundo: 220 Hz.' },
      { id: 'M0-E05-26', ojos: 'normal', mira: 'der', momentos: [{ en: 0.75, mira: 'abajoDer' }], texto: 'Y cuánto se aleja la onda de la línea del centro, hacia arriba y hacia abajo, es su amplitud. Esa es la otra perilla.' },
      { id: 'M0-E05-39', ojos: 'tierno', mira: 'frente', momentos: [{ en: 0.5, ojos: 'brillantes', mira: 'der' }], texto: 'Esto es lo que más me gusta de esta mesa. Lo que dibuja la pantalla y lo que oyes son la misma cosa.' },
    ],
    'M0-E11': [
      { id: 'M0-E11-76', ojos: 'normal', mira: 'arribaDer', momentos: [{ en: 0.6, ojos: 'guino', mira: 'frente' }], texto: 'Con cualquiera encendido, la pantalla sigue dibujando la señal. El del papelito es otro aviso: ese lo destapamos más adelante.' },
      { id: 'M0-E11-87', ojos: 'entornados', mira: 'frente', texto: 'Así que te propongo un trato. Cuando algo se vea muy claro en una pantalla, te pregunto qué oyes antes de cantar victoria.' },
      { id: 'M0-E11-88', ojos: 'brillantes', mira: 'frente', momentos: [{ en: 0.75, ojos: 'guino' }], texto: 'Y tú, si me ves con la perilla en la mano y los ojos brillantes, mira también los avisos y tu franja. No solo la gráfica.' },
    ],
  };
  const MARCAS = ['Encendido', 'El tono', 'Las perillas', 'Lo mismo', 'El periodo', 'La amplitud', 'Reto', 'Tercera perilla'];

  let linea = $state(0);

  // Los ojos de Stereo: la expresión de cada línea y sus cambios, según un
  // avance estimado por la longitud del texto (estas líneas no tienen voz).
  let ojos = $state<Ojos>('normal');
  let mirada = $state<Mirada>('frente');
  let cambio = 0;
  let momentos: Momento[] = [];
  let inicioLinea = 0;
  let duracion = 1;
  let reaccionHasta = 0;
  function mirar(o?: Ojos, m?: Mirada) {
    if (o && o !== ojos) {
      ojos = o;
      cambio = performance.now();
    }
    if (m) mirada = m;
  }
  /** Una reacción breve a lo que hace el estudiante; luego vuelve a la línea. */
  let previo: { o: Ojos; m: Mirada } | null = null;
  function reaccionar(o: Ojos, m: Mirada, ms = 1600) {
    if (!previo) previo = { o: ojos, m: mirada };
    mirar(o, m);
    reaccionHasta = performance.now() + ms;
  }
  const lineas = $derived(LINEAS[momento]);
  const texto = $derived(linea < lineas.length ? lineas[linea].texto : '');

  $effect(() => {
    const l = lineas[linea];
    if (!l) return;
    previo = null;
    mirar(l.ojos, l.mira);
    momentos = [...(l.momentos ?? [])].sort((a, b) => a.en - b.en);
    inicioLinea = performance.now();
    duracion = Math.max(1800, l.texto.length * 62);
  });

  // Generador: frecuencia en escala logarítmica de 5 Hz a 22 kHz.
  const F_MIN = 5;
  const F_MAX = 22_000;
  const aFrecuencia = (v: number) => F_MIN * Math.pow(F_MAX / F_MIN, v);
  let vFrecuencia = $state(Math.log(220 / F_MIN) / Math.log(F_MAX / F_MIN));
  let vAmplitud = $state(0.3);
  let vFase = $state(0);
  let vVolumen = $state(0.7);
  let sonando = $state(false);

  const f = $derived(aFrecuencia(vFrecuencia));
  const A = $derived(vAmplitud);
  const fase = $derived(momento === 'M0-E05' ? 0 : vFase * 360);

  const numero = (x: number, d = 0) => x.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const hercios = (x: number) => (x >= 1000 ? `${numero(x / 1000, 1)} kHz` : `${numero(x, x < 20 ? 1 : 0)} Hz`);

  // Números en LaTeX: coma decimal {,} y espacio fino entre miles.
  const tex = (x: number, d = 0) => numero(x, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const ecuacion = $derived.by(() => {
    const a = tex(sonando ? A : 0, 2);
    const fx = tex(f, f < 20 ? 1 : 0);
    const expr =
      momento === 'M0-E05'
        ? `x(t) = ${a}\\cos(2\\pi\\cdot ${fx}\\,t)`
        : `x(t) = ${a}\\cos(2\\pi\\cdot ${fx}\\,t + ${tex(fase)}^\\circ)`;
    return katex.renderToString(expr, { throwOnError: false });
  });
  const periodo = $derived(1 / f);

  $effect(() => {
    audioTaller.ajustarTono(f, A);
  });
  $effect(() => {
    audioTaller.volumenParlante(vVolumen * vVolumen);
  });

  function alternarTono() {
    if (audioTaller.sonando) {
      audioTaller.pararTono();
      sonando = false;
    } else {
      audioTaller.clic();
      audioTaller.tocarTono(f, A);
      sonando = true;
      reaccionar('feliz', 'der');
    }
  }

  // Avisos de audibilidad (diseno.md, Sonido 1): solo con el tono sonando.
  const avisos = $derived({
    infra: sonando && f < 20,
    quizas: sonando && f >= 16_000 && f <= 20_000,
    ultra: sonando && f > 20_000,
  });

  // Cuando se enciende un aviso, Stereo mira el panel: enseña dónde mirar.
  let avisoPrevio = false;
  $effect(() => {
    const hay = avisos.infra || avisos.quizas || avisos.ultra;
    if (hay && !avisoPrevio) reaccionar('sorpresa', 'arribaDer', 2200);
    avisoPrevio = hay;
  });

  // Barrita del parlante y lucecita del limitador.
  let nivel = $state(-Infinity);
  let tope = $state(false);
  let rafNivel = 0;

  // Pantalla de fósforo del osciloscopio: 312 × 180 ampliados ×2.
  let pantalla: HTMLCanvasElement;
  const PW = 312;
  const PH = 180;

  function dibujarPantalla() {
    const ctx = pantalla.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    ctx.fillStyle = '#3a3560';
    for (let i = 1; i < 10; i++) ctx.fillRect(Math.round((PW * i) / 10), 0, 1, PH);
    for (let j = 1; j < 8; j++) ctx.fillRect(0, Math.round((PH * j) / 8), PW, 1);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, PH / 2, PW, 1);

    const ventana = Math.min(1.2, Math.max(0.002, 3 / f));
    const amp = sonando ? A : 0;
    const y = (x: number) => {
      const t = (x / PW) * ventana;
      return PH / 2 - amp * (PH / 2 - 8) * Math.cos(2 * Math.PI * f * t + (fase * Math.PI) / 180);
    };
    for (const [ancho, color, alfa] of [
      [5, '#3ee0d0', 0.18],
      [2, '#3ee0d0', 1],
    ] as const) {
      ctx.globalAlpha = alfa;
      ctx.strokeStyle = color;
      ctx.lineWidth = ancho;
      ctx.beginPath();
      for (let x = 0; x <= PW; x++) x === 0 ? ctx.moveTo(x, y(x)) : ctx.lineTo(x, y(x));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const division = $derived.by(() => {
    const d = Math.min(1.2, Math.max(0.002, 3 / f)) / 10;
    return d >= 0.1 ? `${numero(d, 2)} s` : `${numero(d * 1000, d < 0.001 ? 2 : 1)} ms`;
  });

  $effect(() => {
    void [f, A, fase, sonando];
    if (pantalla) dibujarPantalla();
  });

  onMount(() => {
    const leer = () => {
      nivel = audioTaller.nivelDb();
      tope = audioTaller.limitando();
      rafNivel = requestAnimationFrame(leer);
    };
    rafNivel = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(rafNivel);
    audioTaller.pararTono();
  });

  const SEGMENTOS = 16;
  const encendidos = $derived(Math.max(0, Math.min(SEGMENTOS, Math.round(((nivel + 48) / 48) * SEGMENTOS))));

  let hojaAbierta = $state(false);

  function teclado(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest('[role="slider"]')) return;
    if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      linea++;
    } else if (e.key === 'm' || e.key === 'M') audioTaller.alternarSilencio();
    else if (e.key === 'Escape') hojaAbierta = false;
  }

  function dibujar(p: Pincel, t: number) {
    if (previo && t > reaccionHasta) {
      mirar(previo.o, previo.m);
      previo = null;
    }
    const avance = (t - inicioLinea) / duracion;
    while (momentos.length && momentos[0].en <= avance) {
      const m = momentos.shift()!;
      if (previo) previo = { o: m.ojos ?? previo.o, m: m.mira ?? previo.m };
      else mirar(m.ojos, m.mira);
    }
    dibujarMesa(p);
    dibujarStereo(p, 2, 117, {
      pose: 'quieto',
      // Los ojos brillantes con la perilla en la mano son la señal del trato
      // «¿Y se oye?» (M0-E11): las reacciones no los usan.
      ojos,
      mirada,
      cambio,
      mejillas: false,
      hablando: false,
      t,
    });
  }
</script>

<svelte:window onkeydown={teclado} />

<div class="mesa">
  <Lienzo {dibujar} />
  <Cuerda marcas={MARCAS.map((nombre) => ({ nombre, pasada: true }))} actual={MARCAS.length - 1} onir={() => audioTaller.clic(true)} />

  <!-- Zona de estudio: la pantalla de fósforo, dentro del marco de latón. -->
  <div class="osciloscopio fosforo">
    <canvas bind:this={pantalla} width={PW} height={PH}></canvas>
    <div class="ecuacion">{@html ecuacion}</div>
    <div class="escala">
      {division} por división · T = 1/f = {periodo >= 0.1 ? `${numero(periodo, 2)} s` : `${numero(periodo * 1000, 2)} ms`}
    </div>
  </div>
  <span class="placa rotulo-osc">OSCILOSCOPIO</span>
  {#if momento === 'M0-E11'}
    <span class="papelito y-se-oye">¿Y se oye?</span>
  {/if}

  <!-- Generador -->
  <div class="generador">
    <div class="cabecera">
      <span class="placa">GENERADOR</span>
      <button type="button" class="boton-laton" aria-pressed={sonando} onclick={alternarTono}>
        <span class="lucecita ambar" class:encendida={sonando}></span>
        {sonando ? 'CALLAR' : 'TONO'}
      </button>
    </div>
    <div class="perillas">
      <Perilla bind:valor={vFrecuencia} etiqueta="FRECUENCIA" lectura={hercios(f)} />
      <Perilla bind:valor={vAmplitud} etiqueta="AMPLITUD" lectura={numero(A, 2)} />
      <Perilla bind:valor={vFase} etiqueta="FASE" lectura="{numero(fase)}°" tapada={momento === 'M0-E05'} />
    </div>
  </div>

  <!-- Televisor de pruebas: panel de avisos y panel del parlante. -->
  <div class="avisos">
    <span class="placa">AVISOS</span>
    <ul>
      <li><span class="lucecita ambar" class:encendida={avisos.infra}></span>No audible (infrasonido)</li>
      <li><span class="lucecita ambar" class:encendida={avisos.quizas}></span>Podría no oírse</li>
      <li><span class="lucecita ambar" class:encendida={avisos.ultra}></span>No audible (ultrasonido)</li>
      <li class="tapado"><span class="papelito" title="Ese lo destapamos más adelante">?</span></li>
    </ul>
  </div>

  <div class="parlante">
    <span class="placa">PARLANTE</span>
    <div class="cuerpo-parlante">
      <div class="barrita fosforo" role="meter" aria-label="Nivel del parlante" aria-valuemin={-48} aria-valuemax={0} aria-valuenow={Math.max(-48, Math.round(nivel))}>
        {#each { length: SEGMENTOS } as _, k (k)}
          <span class="segmento" class:on={SEGMENTOS - k <= encendidos} class:alto={k < 3}></span>
        {/each}
        <span class="db">{Number.isFinite(nivel) && nivel > -60 ? `${numero(nivel)} dB` : '—'}</span>
      </div>
      <div class="controles">
        <Perilla bind:valor={vVolumen} etiqueta="VOLUMEN" lectura="{Math.round(vVolumen * 100)} %" />
        <span class="tope"><span class="lucecita" class:encendida={tope}></span>TOPE</span>
        <button type="button" class="boton-laton" onclick={() => audioTaller.alternarSilencio()}>SILENCIO</button>
      </div>
    </div>
  </div>

  <!-- Objetos de la mesa que hacen de interfaz. -->
  <button type="button" class="hoja papelito" onclick={() => (hojaAbierta = true)}>
    <span class="clavo"></span>
    <strong>Lo que vas a poder hacer</strong>
    <span>Hoja de taller · 6 puntos</span>
    {#if momento === 'M0-E11'}<span class="lapiz">tu franja: 31 Hz a 17,4 kHz</span>{/if}
  </button>
  <div class="atajos papelito" aria-label="Atajos de teclado">
    <span>Intro · seguir</span>
    <span>Espacio · pausa</span>
    <span>R · repetir</span>
    <span>← → · banderitas</span>
    <span>M · silencio</span>
  </div>

  {#if hojaAbierta}
    <div class="hoja-abierta papel-laton escalon" role="dialog" aria-label="Lo que vas a poder hacer">
      <h3>Lo que vas a poder hacer al terminar esta mesa</h3>
      <ol>
        <li>Seguir en el esquema del taller el camino de un sonido por sus cinco etapas, de donde nace a donde llega, y señalar dónde se puede deformar o ensuciar con ruido.</li>
        <li>Relacionar las tres perillas de un tono con lo que se ve en el osciloscopio y con lo que se oye.</li>
        <li>Medir en una gráfica qué tan fuerte es un sonido de verdad, y comparar lo que marca el medidor con lo que tu oído siente como «más fuerte».</li>
        <li>Distinguir en el osciloscopio una curva lisa y sin cortes de una hecha de puntos sueltos o de escalones: el viaje que hará tu canción.</li>
        <li>Predecir cómo cambian la gráfica y el sonido cuando un sonido se corre en el tiempo, se aprieta o se estira, o se pone al revés.</li>
        <li>Descubrir con un barrido, de lo más grave a lo más agudo, hasta dónde llega tu oído, y explicar por qué el taller avisa cuando algo no se puede oír.</li>
      </ol>
      <button type="button" class="boton-laton" onclick={() => (hojaAbierta = false)}>Colgarla otra vez</button>
    </div>
  {/if}

  <Dialogo
    {texto}
    esperando={true}
    hablando={false}
    pausado={false}
    voz={false}
    sinVoz
    onavanzar={() => linea++}
    onvoz={() => {}}
  />
</div>

<style>
  .mesa {
    position: absolute;
    inset: 0;
  }
  .osciloscopio {
    position: absolute;
    left: 232px;
    top: 152px;
    width: 624px;
    height: 360px;
  }
  .osciloscopio canvas {
    width: 624px;
    height: 360px;
    image-rendering: pixelated;
  }
  .ecuacion {
    position: absolute;
    left: 14px;
    top: 10px;
    padding: 2px 8px;
    background: rgb(18 16 31 / 0.85);
    font-size: 22px;
    color: #e8e6f5;
  }
  .escala {
    position: absolute;
    right: 12px;
    bottom: 8px;
    font-size: 14px;
    color: #8f8ab0;
  }
  .rotulo-osc {
    position: absolute;
    left: 470px;
    top: 528px;
  }
  .y-se-oye {
    position: absolute;
    left: 760px;
    top: 128px;
    padding: 4px 10px;
    font-size: 17px;
    font-weight: 700;
    transform: rotate(7deg);
  }
  .generador {
    position: absolute;
    left: 924px;
    top: 404px;
    width: 256px;
  }
  .cabecera {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .perillas {
    display: flex;
    justify-content: space-between;
    margin: 0 -6px;
  }
  .avisos {
    position: absolute;
    left: 1244px;
    top: 136px;
    width: 264px;
  }
  .avisos ul {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .avisos li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 700;
    color: #2a1a10;
  }
  .avisos .tapado .papelito {
    display: block;
    width: 200px;
    padding: 0 8px;
    transform: rotate(-2deg);
    font-family: var(--fuente-pixel);
    font-size: 10px;
  }
  .parlante {
    position: absolute;
    left: 1244px;
    top: 296px;
    width: 264px;
  }
  .cuerpo-parlante {
    display: flex;
    gap: 16px;
    margin-top: 10px;
  }
  .barrita {
    position: relative;
    display: grid;
    gap: 3px;
    width: 52px;
    padding: 6px;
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
  .hoja {
    position: absolute;
    left: 196px;
    top: 640px;
    width: 236px;
    padding: 18px 14px 12px;
    border: 0;
    display: grid;
    gap: 6px;
    text-align: left;
    font: inherit;
    font-size: 15px;
    cursor: pointer;
    transform: rotate(-1.5deg);
  }
  .hoja strong {
    font-family: var(--fuente-pixel);
    font-size: 10px;
    line-height: 1.5;
  }
  .clavo {
    position: absolute;
    left: 50%;
    top: 4px;
    width: 8px;
    height: 8px;
    background: var(--t-laton);
    box-shadow: 0 0 0 2px #2a1a10;
  }
  .lapiz {
    font-style: italic;
    color: #5a4e44;
  }
  .atajos {
    position: absolute;
    left: 452px;
    top: 612px;
    width: 136px;
    padding: 6px 8px;
    display: grid;
    gap: 1px;
    font-size: 12px;
    font-weight: 700;
    transform: rotate(-3deg);
  }
  .hoja-abierta {
    position: absolute;
    left: 300px;
    top: 150px;
    width: 1000px;
    padding: 40px 48px 32px;
    font-size: 21px;
    z-index: 5;
  }
  .hoja-abierta h3 {
    margin: 0 0 16px;
    font-family: var(--fuente-pixel);
    font-size: 14px;
    font-weight: 400;
  }
  .hoja-abierta ol {
    margin: 0 0 24px;
    padding-left: 28px;
    display: grid;
    gap: 8px;
  }
</style>
