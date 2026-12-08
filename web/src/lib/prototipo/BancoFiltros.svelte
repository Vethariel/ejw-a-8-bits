<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { bordesBanda, campana, filtrar, filtroPractico, impulsoIdeal, impulsoIdealDiscreto, magnitudIdeal, respuesta, respuestaImpulso, type Seccion } from '#lib/dsp/filtros.ts';
  import { audioTaller } from './audio';
  import { leerCancion, muestrasCancion, PARTITURAS } from './cancion';
  import { hercios } from './hercios';
  import Perilla from './Perilla.svelte';
  import type { EstadoFiltros } from './taller';
  import Parlante from './Parlante.svelte';
  import './mesa-ancha.css';

  // La quinta mesa (herramientas.md, «Módulo 4 — Banco de filtros»): arriba,
  // |H(f)| sobre el espectro de entrada y el de salida, en vivo; abajo a la
  // izquierda, la respuesta al impulso h(t); a la derecha, lo que el filtro le
  // hace a un pulso, con la convolución animada. Todo lo que suena por el
  // parlante pasa por el filtro mientras la mesa está abierta.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoFiltros } = $props();

  const fs = $derived(audioTaller.frecuenciaMuestreo);
  const BANDAS_EQ = [100, 300, 1000, 3000, 8000];
  /** Medio segundo de sinc no cabe: el ideal se recorta a 0,2 s por lado y se corre 0,2 s. */
  const MITAD_IDEAL = 0.2;
  const esEq = $derived(estado.tipo === 'ecualizador');
  const tipoFiltro = $derived(esEq ? 'pasa-bajas' : (estado.tipo as 'pasa-bajas' | 'pasa-altas' | 'pasa-banda'));
  const usaIdeal = $derived(!esEq && estado.ideal);

  /** Las secciones del filtro práctico (o del ecualizador): con ellas se oye, se dibuja H y se calcula h. */
  const secciones = $derived<Seccion[]>(
    esEq ? BANDAS_EQ.map((f, k) => campana(f, estado.eq[k], fs)) : filtroPractico(tipoFiltro, estado.orden, estado.fc, fs, estado.octavas),
  );

  // ── La cadena de audio ────────────────────────────────────────────────
  let entrada = $state.raw<AnalyserNode | null>(null);
  let salida = $state.raw<AnalyserNode | null>(null);
  function construir() {
    const ctx = audioTaller.ctx;
    if (!ctx) return;
    const ent = new AnalyserNode(ctx, { fftSize: 4096, smoothingTimeConstant: 0.75 });
    const sal = new AnalyserNode(ctx, { fftSize: 4096, smoothingTimeConstant: 0.75 });
    if (estado.puente) ent.connect(sal);
    else if (usaIdeal) {
      const h = impulsoIdealDiscreto(tipoFiltro, estado.fc, ctx.sampleRate, MITAD_IDEAL, estado.octavas);
      const buffer = new AudioBuffer({ length: h.length, sampleRate: ctx.sampleRate, numberOfChannels: 1 });
      buffer.copyToChannel(h as Float32Array<ArrayBuffer>, 0);
      ent.connect(new ConvolverNode(ctx, { buffer, disableNormalization: true })).connect(sal);
    } else {
      let nodo: AudioNode = ent;
      for (const s of secciones) {
        const iir = new IIRFilterNode(ctx, { feedforward: [...s.b], feedback: [1, s.a[0], s.a[1]] });
        nodo.connect(iir);
        nodo = iir;
      }
      nodo.connect(sal);
    }
    audioTaller.insertarFiltro(ent, sal);
    entrada = ent;
    salida = sal;
  }
  let espera: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    void [secciones, usaIdeal, estado.puente, estado.fc, estado.octavas, tipoFiltro];
    clearTimeout(espera);
    espera = setTimeout(construir, 60);
  });

  // ── Fuentes ───────────────────────────────────────────────────────────
  let sonando = $state(false);
  const cancion = leerCancion()?.notas.length ? leerCancion()! : { notas: PARTITURAS[0].notas };
  function muestrasFuente(): Float32Array {
    const fm = audioTaller.frecuenciaMuestreo;
    if (estado.fuente === 'cancion') return muestrasCancion(cancion.notas, fm);
    const ruido = new Float32Array(fm * 2);
    for (let k = 0; k < ruido.length; k++) ruido[k] = (Math.random() * 2 - 1) * 0.25;
    return ruido;
  }
  async function tocar() {
    await audioTaller.iniciar();
    if (!entrada) construir();
    if (audioTaller.enBucle) audioTaller.pararVentana();
    else audioTaller.tocarBucle(muestrasFuente());
    onaccion('filtros.tocar');
  }
  function elegirFuente(f: EstadoFiltros['fuente']) {
    if (f === estado.fuente) return;
    audioTaller.clic(true);
    estado.fuente = f;
    if (audioTaller.enBucle) audioTaller.tocarBucle(muestrasFuente());
    onaccion('filtros.fuente');
  }
  function elegirTipo(t: EstadoFiltros['tipo']) {
    audioTaller.clic(true);
    estado.tipo = t;
    onaccion('filtros.tipo');
  }

  // ── Las pantallas ─────────────────────────────────────────────────────
  const SW = 384;
  const SH = 98;
  const PW = 186;
  const PH = 140;
  let espectro: HTMLCanvasElement | undefined = $state();
  let impulso: HTMLCanvasElement | undefined = $state();
  let pulso: HTMLCanvasElement | undefined = $state();

  const F_MIN = 20;
  const F_MAX = 20000;
  const xDeF = (f: number) => (Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN)) * SW;
  const fDeX = (x: number) => F_MIN * Math.pow(F_MAX / F_MIN, x / SW);
  /** |H| en dB, como se ve y como suena. */
  function hDb(f: number): number {
    if (estado.puente) return 0;
    if (usaIdeal) return magnitudIdeal(tipoFiltro, f, estado.fc, fs, estado.octavas) ? 0 : -Infinity;
    const H = respuesta(secciones, f, fs);
    return 20 * Math.log10(Math.max(1e-9, Math.hypot(H.re, H.im)));
  }
  const H_ARRIBA = 15;
  const H_ABAJO = -60;
  const yDeH = (db: number) => ((H_ARRIBA - Math.max(H_ABAJO, db)) / (H_ARRIBA - H_ABAJO)) * (SH - 4) + 2;
  const DB_ARRIBA = -20;
  const DB_ABAJO = -110;
  const yDeDb = (db: number) => ((DB_ARRIBA - Math.max(DB_ABAJO, Math.min(DB_ARRIBA, db))) / (DB_ARRIBA - DB_ABAJO)) * SH;
  let datosE = new Float32Array(2048);
  let datosS = new Float32Array(2048);

  function dibujarEspectro() {
    const ctx = espectro?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, SW, SH);
    ctx.fillStyle = '#3a3560';
    for (const f of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) ctx.fillRect(Math.round(xDeF(f)), 0, 1, SH);
    // Los espectros de entrada (gris, relleno) y de salida (cian), si suena algo.
    if (entrada && salida && sonando) {
      const nb = entrada.frequencyBinCount;
      if (datosE.length !== nb) {
        datosE = new Float32Array(nb);
        datosS = new Float32Array(nb);
      }
      entrada.getFloatFrequencyData(datosE);
      salida.getFloatFrequencyData(datosS);
      const df = audioTaller.frecuenciaMuestreo / entrada.fftSize;
      const enX = (d: Float32Array, x: number) => d[Math.min(nb - 1, Math.round(fDeX(x + 0.5) / df))];
      ctx.fillStyle = 'rgb(200 196 232 / 0.25)';
      for (let x = 0; x < SW; x++) {
        const y = yDeDb(enX(datosE, x));
        ctx.fillRect(x, y, 1, SH - y);
      }
      ctx.strokeStyle = '#3ee0d0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < SW; x++) {
        const y = yDeDb(enX(datosS, x));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // −3 dB y 0 dB de H, punteadas.
    ctx.fillStyle = 'rgb(255 210 63 / 0.45)';
    for (let x = 0; x < SW; x += 4) {
      ctx.fillRect(x, Math.round(yDeH(0)), 2, 1);
      ctx.fillRect(x, Math.round(yDeH(-3)), 1, 1);
    }
    // |H(f)| en amarillo.
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= SW; x += 0.5) {
      const y = yDeH(hDb(fDeX(x)));
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    if (!esEq && !estado.puente) {
      const marcas = estado.tipo === 'pasa-banda' ? bordesBanda(estado.fc, estado.octavas, fs) : [estado.fc];
      ctx.fillStyle = '#ff5ca8';
      for (const f of marcas) for (let y = 0; y < SH; y += 4) ctx.fillRect(Math.round(xDeF(f)), y, 1, 2);
    }
  }

  // h(t): una ventana de tiempo a cada lado de t = 0, según el corte.
  const ventanaH = $derived(Math.min(0.03, Math.max(0.0005, (esEq ? 8 : 6) / (esEq ? 300 : tipoFiltro === 'pasa-banda' ? bordesBanda(estado.fc, estado.octavas, fs)[0] : estado.fc))));
  /** h[n] del práctico, una vez por cambio de perillas. */
  const hDiscreto = $derived(usaIdeal ? new Float64Array(0) : respuestaImpulso(secciones, Math.ceil(ventanaH * fs) + 2));
  const curvaH = $derived.by(() => {
    const puntos = new Float64Array(PW);
    if (usaIdeal) {
      for (let x = 0; x < PW; x++) puntos[x] = impulsoIdeal(tipoFiltro, (x / PW - 0.5) * 2 * ventanaH, estado.fc, fs, estado.octavas);
      return puntos;
    }
    const h = hDiscreto;
    for (let x = 0; x < PW; x++) {
      const t = (x / PW - 0.5) * 2 * ventanaH;
      // h[0] lleva la δ de los pasa altas y del ecualizador: se dibuja aparte.
      puntos[x] = t < 0 ? 0 : (h[Math.max(1, Math.round(t * fs))] ?? 0) * fs;
    }
    return puntos;
  });
  const deltaH = $derived(usaIdeal ? (tipoFiltro === 'pasa-altas' ? 1 : 0) : respuestaImpulso(secciones, 2)[0]);

  $effect(() => {
    const ctx = impulso?.getContext('2d');
    if (!ctx) return;
    void [curvaH, deltaH, usaIdeal];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    // Antes de t = 0: si ahí hay algo, el filtro tendría que ver el futuro.
    ctx.fillStyle = usaIdeal ? 'rgb(255 92 168 / 0.12)' : 'rgb(143 138 176 / 0.06)';
    ctx.fillRect(0, 0, PW / 2, PH);
    const yc = PH / 2 + 10;
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, yc, PW, 1);
    ctx.fillRect(PW / 2, 14, 1, PH - 14);
    const pico = Math.max(1e-9, ...Array.from(curvaH, Math.abs));
    const y = (v: number) => yc - (v / pico) * (PH / 2 - 18);
    ctx.strokeStyle = usaIdeal ? '#ff5ca8' : '#3ee0d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x < PW; x++) {
      if (x === 0) ctx.moveTo(x, y(curvaH[x]));
      else ctx.lineTo(x, y(curvaH[x]));
    }
    ctx.stroke();
    if (Math.abs(deltaH) > 0.05) {
      // La δ en t = 0: una flecha.
      ctx.fillStyle = '#ffd23f';
      const arriba = deltaH > 0 ? 16 : PH - 6;
      ctx.fillRect(PW / 2 - 1, Math.min(arriba, yc), 2, Math.abs(yc - arriba));
      ctx.fillRect(PW / 2 - 3, deltaH > 0 ? arriba : arriba - 2, 6, 2);
    }
  });

  // El pulso: de ancho τ, que empieza en t = 0. La salida es su convolución con h.
  const tauPulso = $derived(Math.min(0.02, Math.max(0.0002, 3 / (esEq ? 1000 : estado.tipo === 'pasa-altas' ? estado.fc / 4 : estado.tipo === 'pasa-banda' ? bordesBanda(estado.fc, estado.octavas, fs)[0] : estado.fc))));
  const T_INI = $derived(-0.8 * tauPulso);
  const T_FIN = $derived(2.6 * tauPulso);
  const tDeX = (x: number) => T_INI + (x / PW) * (T_FIN - T_INI);
  const salidaPulso = $derived.by(() => {
    const y = new Float64Array(PW);
    const n = Math.round(tauPulso * fs);
    if (usaIdeal) {
      // ∫₀^τ h(t − s) ds, sumado muestra a muestra.
      for (let x = 0; x < PW; x++) {
        let s = 0;
        const t = tDeX(x);
        for (let m = 0; m < n; m++) s += impulsoIdeal(tipoFiltro, t - m / fs, estado.fc, fs, estado.octavas) / fs;
        y[x] = s + (tipoFiltro === 'pasa-altas' && t >= 0 && t < tauPulso ? 1 : 0);
      }
      return y;
    }
    const total = Math.ceil(T_FIN * fs) + 1;
    const x = new Float64Array(total);
    for (let m = 0; m < n && m < total; m++) x[m] = 1;
    const sal = filtrar(secciones, x);
    for (let k = 0; k < PW; k++) {
      const t = tDeX(k);
      y[k] = t < 0 ? 0 : sal[Math.min(total - 1, Math.round(t * fs))];
    }
    return y;
  });
  let cursor = 0;
  function dibujarPulso(ahora: number) {
    const ctx = pulso?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PH);
    const tope = Math.max(1.2, ...Array.from(salidaPulso, Math.abs)) * 1.05;
    const yc = PH * 0.62;
    const y = (v: number) => yc - (v / tope) * (yc - 16);
    const x0 = ((0 - T_INI) / (T_FIN - T_INI)) * PW;
    const xTau = ((tauPulso - T_INI) / (T_FIN - T_INI)) * PW;
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, Math.round(yc), PW, 1);
    ctx.fillRect(Math.round(x0), 14, 1, PH - 14);
    // La entrada: el pulso, en gris.
    ctx.strokeStyle = '#c8c4e8';
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y(0));
    ctx.lineTo(x0, y(0));
    ctx.lineTo(x0, y(1));
    ctx.lineTo(xTau, y(1));
    ctx.lineTo(xTau, y(0));
    ctx.lineTo(PW, y(0));
    ctx.stroke();
    ctx.globalAlpha = 1;
    let hasta = PW;
    if (estado.convolucion) {
      // La convolución: h(t − s) volteada se desliza; el área de su producto con el pulso es y(t).
      cursor = (ahora / 5000) % 1;
      hasta = Math.round(cursor * PW);
      const t = tDeX(hasta);
      const picoH = Math.max(1e-9, ...Array.from(curvaH, Math.abs));
      const hEn = (s: number) => {
        const d = t - s;
        if (usaIdeal) return impulsoIdeal(tipoFiltro, d, estado.fc, fs, estado.octavas);
        if (d < 0) return 0;
        return (hDiscreto[Math.max(1, Math.round(d * fs))] ?? 0) * fs;
      };
      const hh = Array.from({ length: PW }, (_, k) => hEn(tDeX(k)));
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      hh.forEach((v, k) => {
        const yy = yc - (v / picoH) * (yc - 16) * 0.6;
        if (k === 0) ctx.moveTo(k, yy);
        else ctx.lineTo(k, yy);
      });
      ctx.stroke();
      ctx.fillStyle = 'rgb(255 210 63 / 0.3)';
      for (let k = Math.max(0, Math.floor(x0)); k < Math.min(PW, Math.ceil(xTau)); k++) {
        const yy = yc - (hh[k] / picoH) * (yc - 16) * 0.6;
        ctx.fillRect(k, Math.min(yy, yc), 1, Math.abs(yy - yc));
      }
      ctx.fillStyle = '#ff5ca8';
      ctx.fillRect(hasta, 14, 1, PH - 14);
    }
    // La salida, en cian.
    ctx.strokeStyle = '#3ee0d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x < hasta; x++) {
      if (x === 0) ctx.moveTo(x, y(salidaPulso[x]));
      else ctx.lineTo(x, y(salidaPulso[x]));
    }
    ctx.stroke();
  }

  let raf = 0;
  onMount(() => {
    void audioTaller.iniciar().then(construir);
    const cuadro = (t: number) => {
      sonando = audioTaller.enBucle;
      dibujarEspectro();
      dibujarPulso(t);
      raf = requestAnimationFrame(cuadro);
    };
    raf = requestAnimationFrame(cuadro);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    clearTimeout(espera);
    audioTaller.pararVentana();
    audioTaller.quitarFiltro();
  });

  // ── La pizarra ────────────────────────────────────────────────────────
  const numero = (n: number, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (n: number, d = 0) => numero(n, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const texHz = (f: number) => (f >= 1000 ? `${tex(f / 1000, 2)}\\text{ kHz}` : `${tex(f)}\\text{ Hz}`);
  const formula = $derived.by(() => {
    const l = [`y(t) = x(t) * h(t),\\quad Y(f) = H(f)\\,X(f)`];
    if (esEq) l.push(`\\text{cinco campanas: suben o bajan su banda}`);
    else if (usaIdeal) {
      l.push(`|H(f)| = 1 \\text{ en la banda, } 0 \\text{ fuera}`);
      l.push(tipoFiltro === 'pasa-bajas' ? `h(t) = 2f_c\\operatorname{sinc}(2f_c t):\\ \\text{¡antes de } t = 0!` : `h(t) \\text{ existe antes de } t = 0\\text{: no causal}`);
      l.push(`\\text{para oírlo, el taller espera } ${tex(MITAD_IDEAL, 1)}\\text{ s}`);
    } else {
      l.push(
        tipoFiltro === 'pasa-bajas'
          ? `|H(f)| = \\dfrac{1}{\\sqrt{1 + (f/f_c)^{${2 * estado.orden}}}}`
          : tipoFiltro === 'pasa-altas'
            ? `|H(f)| = \\dfrac{1}{\\sqrt{1 + (f_c/f)^{${2 * estado.orden}}}}`
            : `\\text{pasa altas en } f_1 \\text{ y pasa bajas en } f_2,\\ n = ${estado.orden}`,
      );
      l.push(`h(t) = 0 \\text{ antes de } t = 0\\text{: causal}`);
    }
    if (!esEq) {
      if (estado.tipo === 'pasa-banda') {
        const [f1, f2] = bordesBanda(estado.fc, estado.octavas, fs);
        l.push(`f_1 = ${texHz(f1)},\\ f_2 = ${texHz(f2)}${usaIdeal ? '' : '\\text{: } {-3}\\text{ dB}'}`);
      } else l.push(usaIdeal ? `f_c = ${texHz(estado.fc)}\\text{: el borde, sin transición}` : `f_c = ${texHz(estado.fc)}\\text{: } |H| = {-3}\\text{ dB}`);
    }
    return l.map((x) => katex.renderToString(x, { throwOnError: false }));
  });

  const TIPOS: { id: EstadoFiltros['tipo']; nombre: string }[] = [
    { id: 'pasa-bajas', nombre: 'PASA BAJAS' },
    { id: 'pasa-altas', nombre: 'PASA ALTAS' },
    { id: 'pasa-banda', nombre: 'PASA BANDA' },
    { id: 'ecualizador', nombre: 'ECUALIZADOR' },
  ];
  const aPerillaF = (f: number) => Math.log(f / 50) / Math.log(240);
  const aF = (v: number) => Math.round(50 * Math.pow(240, v));
  const MARCAS_F = [50, 100, 200, 500, 1000, 2000, 5000, 10000];
</script>

<div class="mesa-ancha">
<div class="dft-arriba fosforo" data-ancla="filtros.espectro">
  <canvas bind:this={espectro} width={SW} height={SH}></canvas>
  {#each MARCAS_F as f (f)}
    <span class="dft-rotulo" style:left="{xDeF(f) * 2 + 3}px" style:bottom="2px">{hercios(f)}</span>
  {/each}
  <span class="dft-rotulo" style:left="8px" style:top="4px">amarillo: |H(f)| · gris: lo que entra · cian: lo que sale</span>
  <span class="dft-rotulo" style:right="8px" style:top="{yDeH(0) * 2 - 8}px">0 dB</span>
  <span class="dft-rotulo" style:right="8px" style:top="{yDeH(-3) * 2 + 2}px">−3 dB</span>
  <div class="fuentes" role="radiogroup" aria-label="Fuente" data-ancla="filtros.fuente">
    <button type="button" role="radio" aria-checked={estado.fuente === 'cancion'} onclick={() => elegirFuente('cancion')}>la canción</button>
    <button type="button" role="radio" aria-checked={estado.fuente === 'ruido'} onclick={() => elegirFuente('ruido')}>ruido</button>
  </div>
</div>
<div class="dft-barra"></div>
<div class="panel izq fosforo" data-ancla="filtros.impulso">
  <canvas bind:this={impulso} width={PW} height={PH}></canvas>
  <span class="dft-rotulo" style:left="8px" style:top="4px">h(t), la respuesta al impulso</span>
  <span class="dft-rotulo" style:left="8px" style:bottom="4px">{usaIdeal ? 'antes de t = 0: el futuro' : 'antes de t = 0: nada'}</span>
  <span class="dft-rotulo" style:right="8px" style:bottom="4px">±{numero(ventanaH * 1000, ventanaH < 0.002 ? 2 : 1)} ms</span>
</div>
<div class="separador"></div>
<div class="panel der fosforo" data-ancla="filtros.pulso">
  <canvas bind:this={pulso} width={PW} height={PH}></canvas>
  <span class="dft-rotulo" style:left="8px" style:top="4px">un pulso de {numero(tauPulso * 1000, tauPulso < 0.002 ? 2 : 1)} ms: gris entra, cian sale</span>
  <button type="button" class="conv" data-ancla="filtros.convolucion" aria-pressed={estado.convolucion} onclick={() => { audioTaller.clic(true); estado.convolucion = !estado.convolucion; onaccion('filtros.convolucion'); }}>
    {estado.convolucion ? 'quitar' : 'ver'} la convolución
  </button>
</div>

<div class="dft-pizarra" data-ancla="formula">
  {#each formula as l, k (k)}<span class="linea">{@html l}</span>{/each}
</div>

<div class="dft-tablero">
  <div class="tipos" role="radiogroup" aria-label="Tipo de filtro" data-ancla="filtros.tipo">
    {#each TIPOS as t (t.id)}
      <button type="button" role="radio" class="dft-fuente" aria-checked={estado.tipo === t.id} onclick={() => elegirTipo(t.id)}>{t.nombre}</button>
    {/each}
  </div>
  {#if esEq}
    {#each [[0, 1], [2, 3], [4]] as fila, k (k)}
      <div class="dft-par">
        {#each fila as b (b)}
          <div data-ancla="filtros.eq.{b}">
            <Perilla valor={(estado.eq[b] + 12) / 24} paso={1 / 24} etiqueta={hercios(BANDAS_EQ[b]).toUpperCase()} lectura="{estado.eq[b] > 0 ? '+' : ''}{estado.eq[b]} dB" oncambio={(v) => { estado.eq[b] = Math.round(v * 24 - 12); onaccion('filtros.eq'); }} />
          </div>
        {/each}
        {#if fila.length === 1}
          <button type="button" class="boton-laton" style:align-self="center" onclick={() => { audioTaller.clic(true); estado.eq = [0, 0, 0, 0, 0]; }}>PLANO</button>
        {/if}
      </div>
    {/each}
  {:else}
    <div class="dft-par">
      <div data-ancla="filtros.corte">
        <Perilla valor={aPerillaF(estado.fc)} paso={0.005} etiqueta={estado.tipo === 'pasa-banda' ? 'CENTRO' : 'CORTE'} lectura={hercios(estado.fc)} oncambio={(v) => { estado.fc = aF(v); onaccion('filtros.corte'); }} />
      </div>
      <div data-ancla="filtros.orden" style:opacity={estado.ideal ? 0.35 : 1} style:pointer-events={estado.ideal ? 'none' : 'auto'}>
        <Perilla valor={(estado.orden - 1) / 7} paso={1 / 7} etiqueta="ORDEN" lectura="n = {estado.orden}" oncambio={(v) => { estado.orden = 1 + Math.round(v * 7); onaccion('filtros.orden'); }} />
      </div>
    </div>
    <div class="dft-par">
      <div class="dft-palanca">
        <button type="button" class="palanca" class:abajo={estado.ideal} aria-pressed={estado.ideal} data-ancla="filtros.ideal" onclick={() => { audioTaller.clic(true); estado.ideal = !estado.ideal; onaccion('filtros.ideal'); }} aria-label="Ideal o práctico"><span></span></button>
        <span class="etiqueta">FILTRO</span>
        <span class="lectura">{estado.ideal ? 'ideal' : 'práctico'}</span>
      </div>
      {#if estado.tipo === 'pasa-banda'}
        <div data-ancla="filtros.ancho">
          <Perilla valor={(estado.octavas - 0.5) / 3.5} paso={1 / 14} etiqueta="ANCHO" lectura="{numero(estado.octavas, 2)} oct." oncambio={(v) => { estado.octavas = 0.5 + Math.round(v * 14) / 4; onaccion('filtros.ancho'); }} />
        </div>
      {/if}
    </div>
  {/if}
  <div class="dft-par botones">
    <button type="button" class="boton-laton" data-ancla="filtros.tocar" aria-pressed={sonando} onclick={tocar}>
      <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'PARAR' : 'TOCAR'}
    </button>
    <button type="button" class="boton-laton" data-ancla="filtros.puente" aria-pressed={estado.puente} onclick={() => { audioTaller.clic(true); estado.puente = !estado.puente; onaccion('filtros.puente'); }}>
      {estado.puente ? 'CON FILTRO' : 'SIN FILTRO'}
    </button>
  </div>
</div>

<div class="parlante">
  <Parlante {onaccion} />
</div>
</div>

<style>
  .parlante {
    position: absolute;
    left: 1250px;
    top: 296px;
    width: 264px;
  }
  .panel {
    position: absolute;
    top: 300px;
    width: 372px;
    height: 280px;
  }
  .panel.izq {
    left: 156px;
  }
  .panel.der {
    left: 552px;
  }
  .panel canvas {
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
  .separador {
    position: absolute;
    left: 532px;
    top: 296px;
    width: 16px;
    height: 288px;
    background: #c9a03a;
    box-shadow: inset 2px 0 0 #f0d27a;
  }
  .fuentes {
    position: absolute;
    right: 6px;
    top: 4px;
    display: flex;
    gap: 4px;
  }
  .fuentes button,
  .conv {
    border: 0;
    padding: 2px 8px;
    background: #3a3560;
    color: #e8e6f5;
    font-size: 12px;
    cursor: pointer;
  }
  .fuentes button[aria-checked='true'],
  .conv[aria-pressed='true'] {
    background: #ffd23f;
    color: #12101f;
  }
  .conv {
    position: absolute;
    right: 6px;
    bottom: 6px;
  }
  .tipos {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    width: 224px;
  }
  .tipos :global(.dft-fuente) {
    font-size: 7px;
    padding: 6px 2px;
  }
  .botones .boton-laton {
    width: 106px;
    justify-content: center;
    padding: 8px 4px;
    font-size: 8px;
  }
</style>
