<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { audioTaller } from './audio';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import PipPantalla from './PipPantalla.svelte';
  import Analizador from './Analizador.svelte';
  import Ventanitas from './Ventanitas.svelte';
  import { hercios } from './hercios';
  import { oidoDelEstudiante } from './estudiante';
  import { formulaPip, muestrasVentana, type Transformacion } from './pip';
  import type { EstadoOsciloscopio } from './taller';

  // La primera mesa en marcha (M0-E05 en adelante): el osciloscopio con su
  // interruptor, el generador con sus perillas, la fórmula en vivo y el panel
  // del parlante. Cada control guarda su valor en estado.controles, para que
  // el motor de escenas evalúe metas y ajustes; cada parte es un ancla.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoOsciloscopio } = $props();

  // Frecuencia en escala logarítmica, de 110 a 1760 Hz (cuatro octavas). Desde
  // M0-E10 la perilla llega de 1 Hz a 24 kHz: más abajo y más arriba que el barrido.
  const F_MIN = $derived(estado.rangoAmplio ? 1 : 110);
  const F_MAX = $derived(estado.rangoAmplio ? 24000 : 1760);
  const aPerilla = (f: number) => Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN);
  const aFrecuencia = (v: number) => F_MIN * Math.pow(F_MAX / F_MIN, v);

  const f = $derived(estado.controles['generador.frecuencia'] ?? 220);
  const A = $derived(estado.controles['generador.amplitud'] ?? 0.5);
  /** La fase, en grados. No cambia lo que suena: con un tono solo, no se oye (M0-E06). */
  const fase = $derived(estado.controles['generador.fase'] ?? 0);
  let sonando = $state(false);

  // Pantalla: ventana fija de 10 ms, para que «más vueltas» se vea más juntas.
  // M0-E11: a un segundo por pantalla, con la altura agrandada (0,3 casi la llena).
  const VENTANA = $derived(estado.escalaLenta ? 1 : 0.01);
  const ALTURA = $derived(estado.escalaLenta ? 3 : estado.alturaGrande ? 2.5 : 1);
  /** Cuándo empezó a sonar el tono, y el reloj que redibuja la línea que corre. */
  let inicioTono = 0;
  let reloj = $state(0);
  const PW = 312;
  // Con el analizador en la mesa (M0-E10), el osciloscopio ocupa la mitad de arriba del marco.
  const PH = $derived(estado.analizadorMesa ? 86 : 180);
  const PANTALLA = $derived({ x: 232, y: 152, w: 624, h: estado.analizadorMesa ? 172 : 360 });
  let lienzo: HTMLCanvasElement | undefined = $state();

  const numero = (x: number, d = 0) => x.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (x: number, d = 0) => numero(x, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const linea = (t: string) => katex.renderToString(t, { throwOnError: false });
  // Mientras se mide de oído (M0-E10-47), la frecuencia se tapa en la fórmula y en la perilla.
  const fTex = $derived(estado.numerosTapados ? '\\,?\\,' : tex(f, f < 10 ? 1 : 0));
  const ecuacion = $derived(
    linea(
      estado.faseDestapada
        ? `x(t) = ${tex(sonando ? A : 0, 2)}\\cos(2\\pi\\cdot ${fTex}\\,t + ${tex(fase)}^\\circ)`
        : `x(t) = ${tex(sonando ? A : 0, 2)}\\cos(2\\pi\\cdot ${fTex}\\,t)`,
    ),
  );
  // M0-E07: potencia, valor RMS y decibelios, con los valores de ahora.
  const P = $derived((A * A) / 2);
  const rms = $derived(Math.sqrt(P));
  const dB = $derived(estado.pRef ? 10 * Math.log10(P / estado.pRef) : 0);
  const lineaP = $derived(linea(`P = \\frac{1}{T}\\int_T |x(t)|^2\\,dt = \\frac{A^2}{2} = ${tex(P, 2)}`));
  const lineaRms = $derived(
    linea(
      estado.formulaRms === 'oculto'
        ? `\\text{valor RMS} = \\sqrt{P} = \\;?`
        : estado.formulaRms === 'completo'
          ? `\\text{valor RMS} = \\sqrt{P} = \\tfrac{A}{\\sqrt{2}} \\approx 0{,}707\\cdot A = ${tex(rms, 2)}`
          : `\\text{valor RMS} = \\sqrt{P} \\approx ${tex(rms, 2)}`,
    ),
  );
  const lineaDb = $derived(linea(`\\text{dB} = 10\\log_{10}(P_1/P_2) = ${tex(Math.abs(dB) < 0.05 ? 0 : dB, 1)}`));
  const periodo = $derived(1 / f);

  // ── La plaquita del pip (M0-E09) ──────────────────────────────────────
  const tr = $derived<Transformacion>({
    mover: estado.controles['generador.mover'] ?? 0,
    apretar: estado.controles['generador.apretar'] ?? 1,
    vuelta: (estado.controles['generador.dar_vuelta'] ?? 0) > 0.5,
  });
  const ANCLA_INSTANTE = 'osciloscopio.instante';
  const formulaX = $derived(linea(formulaPip(tr)));
  const propuesta = $derived(estado.propuesta ? linea(formulaPip(estado.propuesta)) : null);
  // Aplicada la propuesta, se borra de la pizarra: queda solo la fórmula en vivo.
  $effect(() => {
    if (estado.propuesta && formulaPip(estado.propuesta) === formulaPip(tr)) estado.propuesta = null;
  });
  // Mover de −0,6 a +0,6 s en pasos de 0,05; apretar de 0,5 a 2, con el 1 en el centro de la perilla.
  const aMover = (v: number) => Math.round((v * 1.2 - 0.6) * 20) / 20;
  const aApretar = (v: number) => Math.round(Math.pow(2, 2 * v - 1) * 20) / 20;
  function fijarPip(ancla: string, v: number) {
    // El pip calla mientras se gira una perilla.
    audioTaller.pararVentana();
    fijar(ancla, v);
  }
  function tocarPip() {
    audioTaller.pararTono();
    audioTaller.tocarVentana(muestrasVentana(tr, audioTaller.frecuenciaMuestreo));
    onaccion('generador.tocar');
  }
  function darVuelta() {
    audioTaller.clic(true);
    fijarPip('generador.dar_vuelta', tr.vuelta ? 0 : 1);
  }

  // ── El barrido (M0-E10) ──────────────────────────────────────────────
  // Arranca en 1 kHz y sube hasta 20 kHz o baja hasta 20 Hz, parejo por el
  // mapa: 20 s por cada trecho de 1 a 10. Otro clic lo detiene y el tono se
  // calla; donde se detuvo queda la marca del oído del estudiante.
  let barrido = $state<{ hasta: number; inicio: number; dura: number } | null>(null);
  const SEGUNDOS_POR_DECADA = 20;
  function alternarBarrido() {
    if (barrido) detenerBarrido();
    else {
      const hasta = estado.direccionBarrido === 'bajar' ? 20 : 20000;
      audioTaller.pararTono();
      estado.controles['generador.frecuencia'] = 1000;
      estado.controles['generador.amplitud'] = 0.3;
      audioTaller.tocarTono(1000, 0.3);
      barrido = { hasta, inicio: performance.now(), dura: SEGUNDOS_POR_DECADA * Math.abs(Math.log10(hasta / 1000)) * 1000 };
    }
    onaccion('generador.barrido');
  }
  function detenerBarrido() {
    if (!barrido) return;
    const fr = estado.controles['generador.frecuencia'];
    barrido = null;
    audioTaller.pararTono();
    estado.controles['generador.barrido'] = fr;
    if (estado.direccionBarrido === 'bajar') estado.oidoGrave = oidoDelEstudiante.grave = fr;
    else estado.oidoAgudo = oidoDelEstudiante.agudo = fr;
  }
  function avanzarBarrido(ahora: number) {
    if (!barrido) return;
    // El botón de silencio también lo detiene.
    if (audioTaller.fuente !== 'generador') return detenerBarrido();
    const x = Math.min(1, (ahora - barrido.inicio) / barrido.dura);
    estado.controles['generador.frecuencia'] = 1000 * Math.pow(barrido.hasta / 1000, x);
    if (x >= 1) detenerBarrido();
  }

  // Los avisos de audibilidad: solo con el tono sonando.
  const encendidos = $derived({ infra: sonando && f < 20, quizas: sonando && f >= 16000 && f <= 20000, ultra: sonando && f > 20000 });

  /** Los botoncitos del osciloscopio (M0-E12): miran la onda en puntitos o en escaloncitos. */
  function alternarModo(modo: 'puntitos' | 'escaloncitos') {
    audioTaller.clic(true);
    estado[modo] = !estado[modo];
    onaccion(modo === 'puntitos' ? 'osciloscopio.puntitos' : 'osciloscopio.escalones');
  }
  /** Congelar la pantalla: el dibujo se queda aunque el tono se calle (M0-E12-07). */
  function congelar() {
    audioTaller.clic(true);
    estado.congelado = estado.congelado ? null : { f, A: sonando ? A : 0 };
    onaccion('osciloscopio.congelar');
  }

  function fijar(ancla: string, v: number) {
    estado.controles[ancla] = v;
    if (sonando) audioTaller.ajustarTono(estado.controles['generador.frecuencia'], estado.controles['generador.amplitud']);
    onaccion(ancla);
  }

  function tocar() {
    if (audioTaller.fuente === 'generador') {
      audioTaller.pararTono();
      sonando = false;
    } else {
      audioTaller.pararTono();
      // Por debajo de 20 Hz, un arranque brusco haría que el parlante diera un golpe que sí se oye.
      audioTaller.tocarTono(f, A, f < 20 ? 0.5 : 0.03);
      sonando = true;
    }
    onaccion('generador.tocar');
  }

  /** «¼ de vuelta = 90°», en vivo con la perilla (M0-E06-24). */
  const FRACCIONES: Record<number, string> = { 0: '0', 45: '⅛', 90: '¼', 120: '⅓', 180: '½', 240: '⅔', 270: '¾', 360: '1' };
  const anotacionFase = $derived.by(() => {
    const g = Math.round(fase);
    const nombre = FRACCIONES[g] ?? numero(g / 360, 2);
    return `${nombre} de vuelta = ${g}°`;
  });

  function destapar() {
    estado.faseDestapada = true;
    audioTaller.clic(true);
    onaccion('generador.papelito');
  }

  function encender() {
    estado.osc = true;
    audioTaller.clic();
    onaccion('osciloscopio.interruptor');
  }

  // Geometría de la pantalla (píxeles del lienzo). Con la onda al cuadrado
  // (M0-E07), la pantalla se divide: la onda arriba y |x(t)|² abajo,
  // alineadas en el tiempo.
  const dividido = $derived(!!estado.cuadrado);
  const yc = $derived(dividido ? 45 : PH / 2);
  const escalaOnda = $derived(dividido ? 38 : PH / 2 - 8);
  const YB = $derived(PH - 8);
  const ESCALA_CUADRADO = 72;
  const ANCLA_MARCA = 'osciloscopio.cuadrado';
  const marca = $derived(estado.controles[ANCLA_MARCA] ?? 0.85);
  const marcaVisible = $derived(estado.pedido === ANCLA_MARCA || !!estado.mediaCuadrado);

  function trazar(ctx: CanvasRenderingContext2D, y: (x: number) => number, color: string, ancho = 2, alfa = 1) {
    ctx.globalAlpha = alfa;
    ctx.strokeStyle = color;
    ctx.lineWidth = ancho;
    ctx.beginPath();
    for (let x = 0; x <= PW; x++) (x === 0 ? ctx.moveTo : ctx.lineTo).call(ctx, x, y(x));
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function dibujar() {
    const ctx = lienzo?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    ctx.fillStyle = '#3a3560';
    for (let k = 1; k < 10; k++) ctx.fillRect(Math.round((PW * k) / 10), 0, 1, PH);
    for (let k = 1; k < 8; k++) ctx.fillRect(0, Math.round((PH * k) / 8), PW, 1);
    if (dividido) {
      ctx.fillStyle = '#8f8ab0';
      ctx.fillRect(0, PH / 2, PW, 1);
    }
    if (estado.marcaPeriodo) {
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(Math.round((PW * 0.0025) / VENTANA), 0, 2, dividido ? PH / 2 : PH);
    }
    // El eje de tiempo va atado al reloj del generador, no al disparo: así la fase se ve (herramientas.md).
    const valor = (fr: number, a: number, grados: number) => (x: number) =>
      a * Math.cos((2 * Math.PI * fr * x * VENTANA) / PW + (grados * Math.PI) / 180);
    const enOnda = (v: (x: number) => number) => (x: number) => yc - v(x) * escalaOnda * ALTURA;
    if (estado.sombra) trazar(ctx, enOnda(valor(estado.sombra.f, estado.sombra.A, estado.sombra.fase)), '#8f8ab0', 3, 0.55);
    if (estado.lineaCero) {
      ctx.fillStyle = '#e8e6f5';
      ctx.fillRect(0, 0, 2, PH);
    }
    if (estado.escalaLenta && !dividido) {
      // La línea que corre dibuja la onda mientras ocurre, de izquierda a derecha;
      // a la derecha de la línea queda la pasada anterior (M0-E11-21).
      const t = sonando ? (reloj - inicioTono) / 1000 : 0;
      const cursor = t % 1;
      const base = t - cursor;
      const y = (x: number) => {
        const frac = x / PW;
        const tau = frac <= cursor ? base + frac : base - 1 + frac;
        if (!sonando || tau < 0) return yc;
        const a = A * (1 - Math.exp(-tau / 0.5));
        return yc - a * Math.cos(2 * Math.PI * f * tau) * escalaOnda * ALTURA;
      };
      trazar(ctx, y, '#3ee0d0', 5, 0.18);
      trazar(ctx, y, '#3ee0d0', 2, 1);
      if (sonando) {
        ctx.fillStyle = '#ff5ca8';
        ctx.fillRect(Math.round(cursor * PW) - 1, 0, 2, PH);
      }
      return;
    }
    // Congelada (M0-E12-07), la pantalla guarda la onda que había al congelarla.
    const amp = estado.congelado ? estado.congelado.A : sonando ? A : 0;
    const v = valor(estado.congelado ? estado.congelado.f : f, amp, fase);
    const fDibujo = estado.congelado ? estado.congelado.f : f;
    // La media de la onda es cero: lo de arriba y lo de abajo, del mismo color (M0-E07-10).
    if (estado.mediaCero) {
      ctx.fillStyle = 'rgb(62 224 208 / 0.18)';
      for (let x = 0; x <= PW; x++) {
        const y = enOnda(v)(x);
        ctx.fillRect(x, Math.min(y, yc), 1, Math.abs(y - yc));
      }
      ctx.fillStyle = '#e8e6f5';
      for (let x = 0; x < PW; x += 6) ctx.fillRect(x, yc, 3, 1);
    }
    if (estado.lineaRms) {
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(0, Math.round(yc - amp * Math.SQRT1_2 * escalaOnda), PW, 1);
    }
    if ((estado.puntitos || estado.escaloncitos) && !dividido) {
      // Los botoncitos solo cambian cómo mira la pantalla: detrás queda la sombra gris de la curva lisa.
      trazar(ctx, enOnda(v), '#8f8ab0', 2, 0.55);
      if (estado.puntitos) {
        // Ocho puntitos por vuelta, cada uno con su palito hasta la línea del centro (M0-E12-16).
        const paso = (PW * (1 / fDibujo / 8)) / VENTANA;
        for (let x = 0; x <= PW; x += paso) {
          const y = enOnda(v)(x);
          ctx.fillStyle = '#3ee0d0';
          ctx.fillRect(Math.round(x), Math.min(y, yc), 1, Math.abs(y - yc));
          ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
        }
      }
      if (estado.escaloncitos) {
        // Siete rayitas parejas de −0,3 a 0,3; la curva se pega a la más cercana (M0-E12-23).
        ctx.fillStyle = 'rgb(255 210 63 / 0.35)';
        for (let k = -3; k <= 3; k++) ctx.fillRect(0, Math.round(yc - k * 0.1 * escalaOnda * ALTURA), PW, 1);
        const escalon = (x: number) => Math.max(-0.3, Math.min(0.3, Math.round(v(x) / 0.1) * 0.1));
        trazar(ctx, enOnda(escalon), '#3ee0d0', 2, 1);
      }
    } else {
      trazar(ctx, enOnda(v), '#3ee0d0', 5, 0.18);
      trazar(ctx, enOnda(v), '#3ee0d0', 2, 1);
    }

    if (dividido) {
      const enCuadrado = (c: number) => YB - c * ESCALA_CUADRADO;
      const techo = enCuadrado(amp * amp);
      if (estado.mediaCuadrado) {
        // Las puntas de las jorobas caen a los huecos: queda una franja plana a la mitad del techo.
        ctx.fillStyle = 'rgb(255 92 168 / 0.25)';
        const media = enCuadrado((amp * amp) / 2);
        ctx.fillRect(0, media, PW, YB - media);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(0, Math.round(media), PW, 2);
      }
      ctx.fillStyle = 'rgb(255 92 168 / 0.6)';
      for (let x = 0; x < PW; x += 6) ctx.fillRect(x, Math.round(techo), 3, 1);
      trazar(ctx, (x) => enCuadrado(v(x) ** 2), '#ff5ca8', 4, 0.2);
      trazar(ctx, (x) => enCuadrado(v(x) ** 2), '#ff5ca8', 2, 1);
      if (marcaVisible) {
        ctx.fillStyle = '#e8e6f5';
        const y = Math.round(enCuadrado(marca * amp * amp));
        for (let x = 0; x < PW; x += 4) ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  $effect(() => {
    void [f, A, fase, sonando, marca, marcaVisible, dividido, estado.osc, estado.marcaPeriodo, estado.sombra, estado.lineaCero];
    void [estado.congelado, estado.puntitos, estado.escaloncitos, ALTURA, reloj, PH];
    void [estado.mediaCero, estado.mediaCuadrado, estado.lineaRms];
    dibujar();
  });

  // El marcador del reto de marcar (M0-E07-25): se arrastra o se mueve con las flechas.
  let arrastrando = false;
  function marcarEn(e: PointerEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const yLienzo = PH / 2 + ((e.clientY - r.top) / r.height) * (PH / 2);
    const amp2 = Math.max(0.01, A * A);
    fijar(ANCLA_MARCA, Math.max(0, Math.min(1.3, (YB - yLienzo) / (ESCALA_CUADRADO * amp2))));
  }
  function teclasMarca(e: KeyboardEvent) {
    const paso = e.shiftKey ? 0.1 : 0.02;
    if (e.key === 'ArrowUp') fijar(ANCLA_MARCA, Math.min(1.3, marca + paso));
    else if (e.key === 'ArrowDown') fijar(ANCLA_MARCA, Math.max(0, marca - paso));
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  // Anclas sobre la onda, en píxeles del escenario: una vuelta, la altura y la marca.
  const anchoVuelta = $derived((PANTALLA.w * periodo) / VENTANA);
  const centroOnda = $derived(PANTALLA.y + yc * 2);
  const altoOnda = $derived(A * escalaOnda * 2 || 20);
  const yTecho = $derived(PANTALLA.y + (YB - A * A * ESCALA_CUADRADO) * 2);

  // Si el motor mueve un control (Stereo gira la perilla, M0-E08-24; una versión A/B), el tono lo sigue.
  $effect(() => {
    void [f, A];
    if (audioTaller.fuente === 'generador') audioTaller.ajustarTono(f, A);
  });

  let raf = 0;
  onMount(() => {
    const leer = (t: number) => {
      avanzarBarrido(t);
      const s = audioTaller.fuente === 'generador';
      if (s && !sonando) inicioTono = t;
      sonando = s;
      if (estado.escalaLenta && sonando) reloj = t;
      raf = requestAnimationFrame(leer);
    };
    raf = requestAnimationFrame(leer);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    audioTaller.pararTono();
  });
</script>

<!-- El osciloscopio: la zona de estudio, fósforo dentro del marco de latón. -->
{#if estado.osc && estado.pip}
  <PipPantalla
    {tr}
    lupa={!!estado.lupa}
    marcando={estado.pedido === ANCLA_INSTANTE}
    marca={estado.controles[ANCLA_INSTANTE] ?? 0}
    conMarca={!!estado.marcaInstante}
    onmarca={(t) => {
      estado.marcaInstante = true;
      fijar(ANCLA_INSTANTE, t);
    }}
    x={PANTALLA.x}
    y={PANTALLA.y}
  />
{:else if estado.osc}
  <div class="pantalla fosforo" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y}px" style:height="{PANTALLA.h}px">
    <canvas bind:this={lienzo} width={PW} height={PH} style:height="{PANTALLA.h}px"></canvas>
    <span class="escala">{estado.escalaLenta ? '0,1 s' : '1 ms'} por división</span>
    {#if estado.etiqueta}<span class="etiqueta-trato papelito">¿Y se oye?</span>{/if}
  </div>
  <span class="ancla" data-ancla="osciloscopio.curva" style:left="{PANTALLA.x + PANTALLA.w * 0.3}px" style:top="{centroOnda - altoOnda * ALTURA}px" style:width="{PANTALLA.w * 0.2}px" style:height="{altoOnda * ALTURA * 2}px"></span>
  <span class="ancla" data-ancla="osciloscopio.rayitas" data-lado="der" style:left="{PANTALLA.x + PANTALLA.w - 60}px" style:top="{centroOnda - 0.3 * escalaOnda * ALTURA * 2}px" style:width="40px" style:height="{0.6 * escalaOnda * ALTURA * 2}px"></span>
  <span class="ancla" data-ancla="osciloscopio.ciclo" style:left="{PANTALLA.x}px" style:top="{centroOnda - altoOnda}px" style:width="{anchoVuelta}px" style:height="{altoOnda * 2}px"></span>
  <span class="ancla" data-ancla="osciloscopio.periodo" style:left="{PANTALLA.x}px" style:top="{centroOnda - altoOnda}px" style:width="{anchoVuelta}px" style:height="10px"></span>
  <span class="ancla" data-ancla="osciloscopio.altura" data-lado="der" style:left="{PANTALLA.x + 2}px" style:top="{centroOnda - altoOnda}px" style:width="8px" style:height="{altoOnda}px"></span>
  {#if dividido}
    <span class="ancla" data-ancla="osciloscopio.cuadrado" data-lado="izq" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y + PANTALLA.h / 2}px" style:width="{PANTALLA.w}px" style:height="{PANTALLA.h / 2}px"></span>
    <span class="ancla" data-ancla="osciloscopio.cuadrado.techo" data-lado="izq" data-anotacion="A² = {numero(A * A, 2)}" style:left="{PANTALLA.x}px" style:top="{yTecho - 2}px" style:width="4px" style:height="4px"></span>
    {#if estado.pedido === ANCLA_MARCA}
      <div
        class="marcador"
        role="slider"
        tabindex="0"
        aria-label="Altura media de la curva de abajo"
        aria-valuemin={0}
        aria-valuemax={130}
        aria-valuenow={Math.round(marca * 100)}
        style:left="{PANTALLA.x}px"
        style:top="{PANTALLA.y + PANTALLA.h / 2}px"
        style:width="{PANTALLA.w}px"
        style:height="{PANTALLA.h / 2}px"
        onpointerdown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          arrastrando = true;
          marcarEn(e);
        }}
        onpointermove={(e) => arrastrando && marcarEn(e)}
        onpointerup={() => (arrastrando = false)}
        onkeydown={teclasMarca}
      ></div>
    {/if}
  {/if}
  <span class="ancla" data-ancla="osciloscopio.inicio" data-lado="der" style:left="{PANTALLA.x}px" style:top="{PANTALLA.y + PANTALLA.h - 70}px" style:width="4px" style:height="40px"></span>
  <span class="ancla" data-ancla="osciloscopio.marca_periodo" data-lado="der" style:left="{PANTALLA.x + (PANTALLA.w * 0.0025) / VENTANA - 4}px" style:top="{PANTALLA.y + PANTALLA.h - 70}px" style:width="8px" style:height="40px"></span>
{/if}
{#if estado.ventanitas}
  <Ventanitas {estado} x={PANTALLA.x} y={PANTALLA.y} />
{/if}
{#if estado.analizadorMesa}
  <Analizador {estado} {f} {A} {sonando} {onaccion} x={PANTALLA.x} y={340} />
{/if}
{#if estado.analizadorMesa}
  <!-- Dos botoncitos que llevan ahí desde el primer día: puntitos y escaloncitos (M0-E11-102, M0-E12). -->
  <button type="button" class="botoncito congelar" data-ancla="osciloscopio.congelar" aria-pressed={!!estado.congelado} onclick={congelar} title="Congelar">
    <span class="dibujo-congelar">❚❚</span>
  </button>
  <button type="button" class="botoncito" data-ancla="osciloscopio.puntitos" aria-pressed={!!estado.puntitos} onclick={() => alternarModo('puntitos')} title="Puntitos">
    <span class="dibujo-puntitos"></span>
  </button>
  <button type="button" class="botoncito escalones" data-ancla="osciloscopio.escalones" aria-pressed={!!estado.escaloncitos} onclick={() => alternarModo('escaloncitos')} title="Escaloncitos">
    <span class="dibujo-escalones"></span>
  </button>
{/if}
{#if estado.avisos}
  <!-- El panel de avisos del televisor (diseno.md, Sonido 1): solo con el tono sonando. -->
  <div class="avisos" data-ancla="parlante.avisos" data-lado="izq" class:parpadea={estado.avisoParpadea}>
    <span class="placa">AVISOS</span>
    <ul>
      {#each [{ k: 'infra', t: 'No audible (infrasonido)' }, { k: 'quizas', t: 'Podría no oírse' }, { k: 'ultra', t: 'No audible (ultrasonido)' }] as l (l.k)}
        {#if estado.avisosCompletos || encendidos[l.k as keyof typeof encendidos]}
          <li class:encendido={encendidos[l.k as keyof typeof encendidos]}><span class="lucecita ambar" class:encendida={encendidos[l.k as keyof typeof encendidos]}></span>{l.t}</li>
        {/if}
      {/each}
      {#if estado.avisosCompletos}<li class="tapado"><span class="lucecita ambar"></span><span class="papelito">?</span></li>{/if}
    </ul>
  </div>
{/if}
{#if estado.numerosTapados}
  <!-- El panel de avisos, tapado mientras se mide de oído (M0-E10-47). -->
  <span class="trapito-avisos" title="Tapado con el trapito: decide tu oído"></span>
{/if}
<!-- La pizarra: la fórmula en vivo, en tiza, junto al osciloscopio y fuera de su pantalla. -->
{#if estado.pizarraTapada}
  <span class="trapito-pizarra" title="Tapada con el trapito: hay que decidir de oído"></span>
{/if}
{#if estado.formula && estado.pip}
  <div class="pizarra">
    <span class="linea" data-ancla="formula.x" data-lado="izq">{@html formulaX}</span>
    {#if propuesta}<span class="linea propuesta" data-ancla="formula" data-lado="izq">{@html propuesta}</span>{/if}
  </div>
{:else if estado.formula}
  <div class="pizarra" data-ancla="formula.phi" data-lado="izq">
    {@html ecuacion}
    {#if estado.verPeriodo && !estado.numerosTapados}<span class="periodo">T = 1/f = {periodo >= 0.1 ? `${numero(periodo, 1)} s` : `${numero(periodo * 1000, 2)} ms`}</span>{/if}
    {#if estado.formulaPotencia}<span class="linea" data-ancla="formula.P" data-lado="izq">{@html lineaP}</span>{/if}
    {#if estado.formulaRms}<span class="linea">{@html lineaRms}</span>{/if}
    {#if estado.formulaDb}<span class="linea">{@html lineaDb}</span>{/if}
  </div>
{/if}

<button
  type="button"
  class="interruptor"
  data-ancla="osciloscopio.interruptor"
  aria-label="Interruptor del osciloscopio"
  aria-pressed={estado.osc}
  onclick={encender}
></button>
<span class="placa rotulo-osc">OSCILOSCOPIO</span>

<!-- El generador. -->
<div class="generador">
  <div class="cabecera">
    <span class="placa">GENERADOR</span>
    {#if estado.barrido && !estado.pip}
      <button type="button" class="boton-laton barrido" data-ancla="generador.barrido" aria-pressed={!!barrido} onclick={alternarBarrido} title="Barrido">
        <span class="lucecita ambar" class:encendida={!!barrido}></span>{estado.direccionBarrido === 'bajar' ? '◀◀' : '▶▶'}
      </button>
    {/if}
    {#if estado.pip}
      <button type="button" class="boton-laton" data-ancla="generador.tocar" onclick={tocarPip}>
        <span class="lucecita ambar"></span>
        PIP
      </button>
    {:else}
      <button type="button" class="boton-laton" data-ancla="generador.tocar" aria-pressed={sonando} onclick={tocar}>
        <span class="lucecita ambar" class:encendida={sonando}></span>
        {sonando ? 'CALLAR' : 'TONO'}
      </button>
    {/if}
  </div>
  {#if estado.pip}
    <!-- La plaquita enchufada en el costado: mover, apretar o estirar y dar vuelta. -->
    <div class="perillas">
      <div data-ancla="generador.mover">
        <Perilla valor={(tr.mover + 0.6) / 1.2} paso={0.05 / 1.2} etiqueta="MOVER" lectura="{numero(tr.mover, 2)} s" oncambio={(v) => fijarPip('generador.mover', aMover(v))} />
      </div>
      <div data-ancla="generador.apretar">
        <Perilla valor={(Math.log2(tr.apretar) + 1) / 2} paso={0.04} etiqueta="APRETAR" lectura="×{numero(tr.apretar, 2)}" oncambio={(v) => fijarPip('generador.apretar', aApretar(v))} />
      </div>
      <div class="vuelta">
        <button type="button" class="palanca" class:abajo={tr.vuelta} data-ancla="generador.dar_vuelta" aria-pressed={tr.vuelta} onclick={darVuelta} aria-label="Dar vuelta">
          <span></span>
        </button>
        <span class="placa">DAR VUELTA</span>
      </div>
    </div>
  {:else}
  <div class="perillas">
    <div data-ancla="generador.frecuencia">
      <Perilla valor={aPerilla(f)} etiqueta="FRECUENCIA" lectura={estado.numerosTapados ? '?' : hercios(f)} oncambio={(v) => fijar('generador.frecuencia', aFrecuencia(v))} />
    </div>
    <div data-ancla="generador.amplitud">
      <Perilla valor={A} etiqueta="AMPLITUD" lectura={numero(A, 2)} oncambio={(v) => fijar('generador.amplitud', v)} />
    </div>
    <div data-ancla={estado.faseDestapada ? 'generador.fase' : 'generador.papelito'} data-anotacion={estado.faseDestapada ? anotacionFase : undefined}>
      <Perilla
        valor={fase / 360}
        etiqueta="FASE"
        lectura="{numero(fase)}°"
        tapada={!estado.faseDestapada}
        ondestapar={destapar}
        oncambio={(v) => fijar('generador.fase', v * 360)}
      />
    </div>
  </div>
  {/if}
</div>

<div class="parlante">
  <Parlante {onaccion} />
</div>

{#if !estado.libre}
  <div class="atajos papelito" aria-label="Atajos de teclado">
    <span>Intro · seguir</span>
    <span>Espacio · pausa</span>
    <span>R · repetir</span>
    <span>← → · banderitas</span>
    <span>M · silencio</span>
  </div>
{/if}
{#if estado.hoja === 'colgada'}
  <div class="colgada papelito">
    <strong>Lo que vas a poder hacer</strong>
    <span>Hoja de taller · 6 puntos</span>
    {#if estado.hojaFranja && estado.oidoGrave && estado.oidoAgudo}
      <!-- M0-E10-88: Stereo apunta la medida junto al último objetivo. -->
      <span class="lapiz">Tu franja: {hercios(estado.oidoGrave)} – {hercios(estado.oidoAgudo)}</span>
    {/if}
  </div>
{/if}

<style>
  .pantalla {
    position: absolute;
    width: 624px;
    height: 360px;
  }
  .pantalla canvas {
    width: 624px;
    image-rendering: pixelated;
  }
  .pizarra {
    position: absolute;
    left: 916px;
    top: 140px;
    width: 276px;
    height: 216px;
    display: grid;
    align-content: start;
    gap: 6px;
    overflow: hidden;
    font-size: 13.5px;
    color: #eef0e6;
    text-shadow: 0 0 1px rgb(238 240 230 / 0.6);
  }
  .barrido {
    padding-inline: 8px;
    font-size: 12px;
  }
  .lapiz {
    font-family: 'Comic Sans MS', cursive;
    font-size: 15px;
    color: #3a3a6a;
    transform: rotate(-2deg);
  }
  .etiqueta-trato {
    position: absolute;
    right: 14px;
    top: 10px;
    padding: 2px 8px;
    font-size: 15px;
    font-weight: 700;
    transform: rotate(7deg);
  }
  .botoncito {
    position: absolute;
    left: 652px;
    top: 526px;
    width: 36px;
    height: 28px;
    display: grid;
    place-items: center;
    border: 0;
    background: #3a2a1c;
    box-shadow: 0 0 0 3px #c9a03a;
    cursor: pointer;
  }
  .botoncito.congelar {
    left: 652px;
  }
  .botoncito:not(.congelar):not(.escalones) {
    left: 700px;
  }
  .botoncito.escalones {
    left: 748px;
  }
  .dibujo-congelar {
    font-size: 11px;
    color: #3ee0d0;
  }
  .botoncito[aria-pressed='true'] {
    box-shadow:
      0 0 0 3px #ffd23f,
      0 0 10px #ffd23f;
  }
  .dibujo-puntitos {
    width: 20px;
    height: 12px;
    background: radial-gradient(circle, #3ee0d0 2px, transparent 2.5px) 0 0 / 5px 6px;
  }
  .dibujo-escalones {
    width: 20px;
    height: 12px;
    background: linear-gradient(#3ee0d0, #3ee0d0) 0 9px / 5px 2px no-repeat, linear-gradient(#3ee0d0, #3ee0d0) 5px 6px / 5px 2px no-repeat,
      linear-gradient(#3ee0d0, #3ee0d0) 10px 3px / 5px 2px no-repeat, linear-gradient(#3ee0d0, #3ee0d0) 15px 0 / 5px 2px no-repeat;
  }
  .avisos {
    position: absolute;
    left: 1244px;
    top: 136px;
    width: 268px;
    display: grid;
    gap: 6px;
  }
  .avisos ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
  }
  .avisos li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 700;
    color: #2a1a10;
    opacity: 0.55;
  }
  .avisos li.encendido {
    opacity: 1;
  }
  .avisos .papelito {
    padding: 0 10px;
  }
  .parpadea li.encendido {
    animation: parpadeo 0.5s steps(2) 4;
  }
  @keyframes parpadeo {
    50% {
      opacity: 0.2;
    }
  }
  .trapito-avisos {
    position: absolute;
    left: 1228px;
    top: 120px;
    width: 300px;
    height: 160px;
    background: repeating-linear-gradient(45deg, #9a8a6a 0 8px, #8a7a5a 8px 16px);
    box-shadow:
      0 0 0 3px #2a1a10,
      6px 8px 0 2px rgb(0 0 0 / 0.3);
    transform: rotate(-1.5deg);
    z-index: 3;
  }
  .trapito-pizarra {
    position: absolute;
    left: 906px;
    top: 128px;
    width: 300px;
    height: 240px;
    background: repeating-linear-gradient(45deg, #9a8a6a 0 8px, #8a7a5a 8px 16px);
    box-shadow:
      0 0 0 3px #2a1a10,
      6px 8px 0 2px rgb(0 0 0 / 0.3);
    transform: rotate(2deg);
    z-index: 3;
  }
  .linea {
    display: block;
  }
  .marcador {
    position: absolute;
    cursor: ns-resize;
    touch-action: none;
  }
  .marcador:focus-visible {
    outline: 3px solid var(--t-ambar-claro);
  }
  .propuesta {
    opacity: 0.45;
  }
  .vuelta {
    display: grid;
    justify-items: center;
    gap: 6px;
    width: 76px;
  }
  .vuelta .placa {
    font-size: 8px;
  }
  .palanca {
    position: relative;
    width: 32px;
    height: 56px;
    border: 0;
    background: #3a2a1c;
    box-shadow:
      0 0 0 3px #c9a03a,
      inset 0 0 0 3px #1a0f0a;
    cursor: pointer;
  }
  .palanca span {
    position: absolute;
    left: 8px;
    top: 6px;
    width: 16px;
    height: 20px;
    background: #e8c860;
    box-shadow: inset -3px -3px 0 #a07a2a;
    transition: top 0.08s steps(2);
  }
  .palanca.abajo span {
    top: 30px;
  }
  .periodo {
    font-size: 14px;
    color: #ffd23f;
  }
  .escala {
    position: absolute;
    right: 12px;
    bottom: 8px;
    font-size: 14px;
    color: #8f8ab0;
  }
  .ancla {
    position: absolute;
    pointer-events: none;
  }
  .interruptor {
    position: absolute;
    left: 792px;
    top: 528px;
    width: 56px;
    height: 32px;
    background: none;
    cursor: pointer;
  }
  .rotulo-osc {
    position: absolute;
    left: 470px;
    top: 528px;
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
  .parlante {
    position: absolute;
    left: 1244px;
    top: 296px;
    width: 264px;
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
  .colgada {
    position: absolute;
    left: 196px;
    top: 640px;
    width: 236px;
    padding: 18px 14px 12px;
    display: grid;
    gap: 6px;
    font-size: 15px;
    transform: rotate(-1.5deg);
  }
  .colgada strong {
    font-family: var(--fuente-pixel);
    font-size: 10px;
    line-height: 1.5;
  }
</style>
