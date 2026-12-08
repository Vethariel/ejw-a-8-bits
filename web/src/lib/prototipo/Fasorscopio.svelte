<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import katex from 'katex';
  import { magnitud } from '#lib/dsp/complejo.ts';
  import { espectroBilateral } from '#lib/dsp/fasores.ts';
  import { audioTaller } from './audio';
  import { hercios } from './hercios';
  import Parlante from './Parlante.svelte';
  import Perilla from './Perilla.svelte';
  import type { EstadoFasorscopio, FasorMesa } from './taller';

  // La segunda mesa (herramientas.md, «Módulo 1 — Fasorscopio»): hasta tres
  // fasores girando en el plano complejo, la lamparita que proyecta la sombra
  // de la punta en el eje real y la tira que dibuja esa sombra en el tiempo.
  // El parlantito manda la sombra del eje real al parlante del televisor: lo
  // que suena es Re{Σ A·e^{j(±ωt + φ)}}. Al lado, el analizador bilateral.
  // Cada control guarda su valor en el estado y es un ancla del guion.
  let { onaccion, estado }: { onaccion: (ancla: string) => void; estado: EstadoFasorscopio } = $props();

  const COLORES = ['#3ee0d0', '#ff5ca8', '#ffd23f'];
  const DOS_PI = 2 * Math.PI;

  // ── Perillas ──────────────────────────────────────────────────────────
  // El giro, en escala logarítmica: de un cuarto de vuelta por segundo
  // (se ve girar) a 2000 (un tono agudo).
  const F_MIN = 0.25;
  const F_MAX = 2000;
  const aPerilla = (f: number) => Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN);
  function aGiro(v: number): number {
    const f = F_MIN * Math.pow(F_MAX / F_MIN, v);
    const paso = f < 2 ? 0.05 : f < 20 ? 0.1 : f < 200 ? 1 : 2;
    return Math.round(f / paso) * paso;
  }
  const A_MAX = 0.5;

  const elegido = $derived(estado.fasores[estado.elegido]);
  const encendidos = $derived(estado.fasores.map((f, k) => ({ ...f, k })).filter((f) => f.encendido && f.A > 0));

  function fijar(cambio: Partial<FasorMesa>, ancla: string) {
    Object.assign(estado.fasores[estado.elegido], cambio);
    onaccion(ancla);
  }
  function alternar(campo: 'conjugado' | 'suma' | 'lateral' | 'lenta' | 'bilateral', ancla: string) {
    audioTaller.clic(true);
    estado[campo] = !estado[campo];
    onaccion(ancla);
  }
  function elegir(k: number) {
    audioTaller.clic(true);
    estado.elegido = k;
  }

  // ── Sonido ────────────────────────────────────────────────────────────
  // A·cos(±ωt + φ) = A·cos(ωt ± φ): lo que suena tiene la fase con el signo del sentido.
  const sentido = (f: FasorMesa) => (f.horario ? -1 : 1);
  const paraAudio = $derived(estado.fasores.map((f) => ({ f: f.f, A: f.encendido ? f.A : 0, psi: (sentido(f) * f.fase * Math.PI) / 180 })));
  let sonando = $state(false);
  $effect(() => {
    if (sonando) audioTaller.ajustarFasores(paraAudio);
  });
  async function parlantito() {
    // El botón es un gesto: si se entró directo (sin el menú), aquí arranca el audio.
    await audioTaller.iniciar();
    if (audioTaller.fuente === 'fasores') {
      audioTaller.pararFasores();
      sonando = false;
    } else {
      audioTaller.tocarFasores(paraAudio);
      // La pantalla y el parlante arrancan juntos desde cero.
      angulos.fill(0);
      sonando = true;
    }
    onaccion('fasorscopio.parlante');
  }
  function desdeCero() {
    audioTaller.clic(true);
    angulos.fill(0);
    if (sonando) audioTaller.tocarFasores(paraAudio);
    onaccion('fasorscopio.cero');
  }
  const graves = $derived(sonando && encendidos.some((f) => f.f < 20));

  // ── El giro en pantalla ───────────────────────────────────────────────
  /** Ángulo acumulado de cada fasor (sin la fase): sigue continuo cuando cambia el giro. */
  const angulos = [0, 0, 0];
  /** La cámara lenta deja al fasor más rápido en media vuelta por segundo. */
  const fMax = $derived(Math.max(0.01, ...encendidos.map((f) => f.f)));
  const lentitud = $derived(estado.lenta ? Math.min(1, 0.5 / fMax) : 1);
  /** Encima de unas seis vueltas por segundo, la flecha ya no se ve: es un disco de luz. */
  const DISCO = 6;

  // Tamaños: la pantalla redonda (400 × 400 en el escenario) y la tira (400 × 112), a la mitad de resolución.
  const PW = 200;
  const TH = 56;
  const C = PW / 2;
  const RADIO = 88;
  const escala = $derived(RADIO / Math.max(0.25, estado.suma ? encendidos.reduce((s, f) => s + f.A, 0) : Math.max(0, ...encendidos.map((f) => f.A))));
  let pantalla: HTMLCanvasElement | undefined = $state();
  let tira: HTMLCanvasElement | undefined = $state();

  // Ventana de la tira: automática (dos vueltas y media del fasor más rápido, tal como se ve) o fija.
  let ventanaFija = $state<number | null>(null);
  const ventana = $derived(ventanaFija ?? Math.min(4, Math.max(0.004, 2.5 / (fMax * lentitud))));
  function cambiarVentana(factor: number) {
    audioTaller.clic(true);
    ventanaFija = Math.min(10, Math.max(0.001, ventana * factor));
  }

  type Flecha = { re: number; im: number; color: string; rapido: boolean; gemela: boolean };
  function flechas(): Flecha[] {
    const lista: Flecha[] = [];
    for (const f of encendidos) {
      const a = angulos[f.k] + (f.fase * Math.PI) / 180;
      const rapido = f.f * lentitud > DISCO;
      const color = COLORES[f.k];
      if (estado.conjugado) {
        lista.push({ re: (f.A / 2) * Math.cos(a), im: (f.A / 2) * Math.sin(a), color, rapido, gemela: false });
        lista.push({ re: (f.A / 2) * Math.cos(a), im: -(f.A / 2) * Math.sin(a), color, rapido, gemela: true });
      } else lista.push({ re: f.A * Math.cos(a), im: f.A * Math.sin(a), color, rapido, gemela: false });
    }
    return lista;
  }

  function flecha(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, ancho: number, punteada = false) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = ancho;
    ctx.setLineDash(punteada ? [3, 2] : []);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.setLineDash([]);
    const largo = Math.hypot(x1 - x0, y1 - y0);
    if (largo < 4) return;
    const a = Math.atan2(y1 - y0, x1 - x0);
    const p = 3 + ancho * 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - p * Math.cos(a - 0.45), y1 - p * Math.sin(a - 0.45));
    ctx.lineTo(x1 - p * Math.cos(a + 0.45), y1 - p * Math.sin(a + 0.45));
    ctx.closePath();
    ctx.fill();
  }

  function dibujarPantalla() {
    const ctx = pantalla?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, PW);
    // El círculo y la cruz.
    ctx.strokeStyle = '#3a3560';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(C, C, RADIO + 6, 0, DOS_PI);
    ctx.stroke();
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(4, C, PW - 8, 1);
    ctx.fillRect(C, 4, 1, PW - 8);
    for (const k of [-1, -0.5, 0.5, 1]) {
      ctx.fillRect(C + k * RADIO, C - 2, 1, 5);
      ctx.fillRect(C - 2, C + k * RADIO, 5, 1);
    }

    const lista = flechas();
    const X = (re: number) => C + re * escala;
    const Y = (im: number) => C - im * escala;
    // La lamparita alumbra la suma; sin la suma, cada punta.
    const sombras: { re: number; im: number; color: string; rapido: boolean; A: number }[] = [];
    if (estado.suma) {
      let re = 0;
      let im = 0;
      for (const f of lista) {
        flecha(ctx, X(re), Y(im), X(re + f.re), Y(im + f.im), f.color, 1.5, f.gemela);
        re += f.re;
        im += f.im;
      }
      if (lista.length > 1) flecha(ctx, X(0), Y(0), X(re), Y(im), '#e8e6f5', 2.5);
      sombras.push({ re, im, color: '#e8e6f5', rapido: false, A: 0 });
    } else {
      for (const f of lista) {
        const A = Math.hypot(f.re, f.im);
        if (f.rapido) {
          // El disco de luz: gira tan rápido que solo se ve el círculo que barre.
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.arc(C, C, A * escala, 0, DOS_PI);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = f.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(C, C, A * escala, 0, DOS_PI);
          ctx.stroke();
        } else {
          ctx.globalAlpha = 0.25;
          ctx.strokeStyle = f.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(C, C, A * escala, 0, DOS_PI);
          ctx.stroke();
          ctx.globalAlpha = 1;
          flecha(ctx, X(0), Y(0), X(f.re), Y(f.im), f.color, 2, f.gemela);
        }
        sombras.push({ re: f.re, im: f.im, color: f.color, rapido: f.rapido, A });
      }
    }
    // Las sombras: en el eje real (la que suena) y, con la lamparita lateral, en el imaginario.
    for (const s of sombras) {
      ctx.fillStyle = s.color;
      if (s.rapido) {
        // La sombra de un disco de luz va y viene tan rápido que pinta una raya.
        ctx.globalAlpha = 0.6;
        ctx.fillRect(X(-s.A), C - 1, s.A * escala * 2, 3);
        if (estado.lateral) ctx.fillRect(C - 1, Y(s.A), 3, s.A * escala * 2);
        ctx.globalAlpha = 1;
        continue;
      }
      ctx.globalAlpha = 0.45;
      for (let y = Math.min(Y(s.im), C); y < Math.max(Y(s.im), C); y += 4) ctx.fillRect(Math.round(X(s.re)), y, 1, 2);
      ctx.globalAlpha = 1;
      ctx.fillRect(Math.round(X(s.re)) - 2, C - 2, 5, 5);
      if (estado.lateral) {
        ctx.globalAlpha = 0.45;
        for (let x = Math.min(X(s.re), C); x < Math.max(X(s.re), C); x += 4) ctx.fillRect(x, Math.round(Y(s.im)), 2, 1);
        ctx.globalAlpha = 0.7;
        ctx.fillRect(C - 2, Math.round(Y(s.im)) - 2, 5, 5);
        ctx.globalAlpha = 1;
      }
    }
  }

  function dibujarTira() {
    const ctx = tira?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, PW, TH);
    ctx.fillStyle = '#3a3560';
    ctx.fillRect(C, 0, 1, TH);
    for (let k = 1; k < 4; k++) ctx.fillRect(0, Math.round((TH * k) / 4), PW, 1);
    if (!encendidos.length) return;
    // Arriba, ahora; hacia abajo, lo que ya pasó. El mismo eje real que la pantalla.
    const valorEn = (f: (typeof encendidos)[number], tau: number) =>
      f.A * Math.cos(angulos[f.k] + (f.fase * Math.PI) / 180 - DOS_PI * f.f * sentido(f) * lentitud * tau);
    const trazo = (v: (tau: number) => number, color: string, ancho: number, alfa: number) => {
      ctx.globalAlpha = alfa;
      ctx.strokeStyle = color;
      ctx.lineWidth = ancho;
      ctx.beginPath();
      for (let y = 0; y <= TH; y += 0.5) {
        const x = C + v((y / TH) * ventana) * escala;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    if (encendidos.length > 1) for (const f of encendidos) trazo((tau) => valorEn(f, tau), COLORES[f.k], 1, 0.35);
    const color = encendidos.length > 1 ? '#e8e6f5' : COLORES[encendidos[0].k];
    trazo((tau) => encendidos.reduce((s, f) => s + valorEn(f, tau), 0), color, 1.5, 1);
  }

  let raf = 0;
  let ultimo = 0;
  onMount(() => {
    const cuadro = (t: number) => {
      const dt = ultimo ? Math.min(0.1, (t - ultimo) / 1000) : 0;
      ultimo = t;
      estado.fasores.forEach((f, k) => {
        angulos[k] = (angulos[k] + DOS_PI * f.f * sentido(f) * lentitud * dt) % DOS_PI;
      });
      sonando = audioTaller.fuente === 'fasores';
      dibujarPantalla();
      dibujarTira();
      raf = requestAnimationFrame(cuadro);
    };
    raf = requestAnimationFrame(cuadro);
  });
  onDestroy(() => {
    cancelAnimationFrame(raf);
    audioTaller.pararFasores();
  });

  // ── La pizarra: la fórmula en vivo ──────────────────────────────────
  const numero = (x: number, d = 0) => x.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tex = (x: number, d = 0) => numero(x, d).replace(/,/g, '{,}').replace(/\./g, '\\,');
  const texF = (f: number) => tex(f, f < 10 && f % 1 ? 2 : 0);
  const giro = (f: FasorMesa) => `${f.horario ? '-' : ''}2\\pi\\cdot ${texF(f.f)}\\,t + ${tex(f.fase)}^\\circ`;
  const formula = $derived.by(() => {
    const lineas = encendidos.map((f) => {
      const c = `\\color{${COLORES[f.k]}}`;
      return estado.conjugado
        ? `${c} \\tfrac{${tex(f.A, 2)}}{2}e^{j(${giro(f)})} + \\tfrac{${tex(f.A, 2)}}{2}e^{-j(${giro(f)})}`
        : `${c} x_${f.k + 1}(t) = ${tex(f.A, 2)}\\,e^{j(${giro(f)})}`;
    });
    const suena = encendidos.length
      ? encendidos.map((f) => `${tex(f.A, 2)}\\cos(2\\pi\\cdot ${texF(f.f)}\\,t ${f.horario && f.fase ? '-' : '+'} ${tex(f.fase)}^\\circ)`).join(' + ')
      : '0';
    lineas.push(`\\text{suena: } \\operatorname{Re}\\{\\ldots\\} = ${suena}`);
    return lineas.map((l) => katex.renderToString(l, { throwOnError: false }));
  });

  // ── El analizador: una cara o dos ─────────────────────────────────────
  const AW = 134;
  const AH = 52;
  const BASE = AH - 10;
  let analizador: HTMLCanvasElement | undefined = $state();
  const rayas = $derived.by(() => {
    // El espectro de lo que suena, que es real: A·cos(2πft ± φ).
    const lineas = espectroBilateral(encendidos.map((f) => ({ frecuencia: f.f, amplitud: f.A, fase: (sentido(f) * f.fase * Math.PI) / 180 })));
    if (estado.bilateral) return lineas.map((l) => ({ f: l.frecuencia, alto: magnitud(l.coeficiente) }));
    return lineas.filter((l) => l.frecuencia >= 0).map((l) => ({ f: l.frecuencia, alto: (l.frecuencia > 0 ? 2 : 1) * magnitud(l.coeficiente) }));
  });
  /** Hasta dónde llega el mapa: un número redondo por encima de la raya más alta. */
  const tope = $derived.by(() => {
    const m = Math.max(1, ...rayas.map((r) => Math.abs(r.f))) * 1.2;
    const p = Math.pow(10, Math.floor(Math.log10(m)));
    return [1, 2, 5, 10].map((k) => k * p).find((v) => v >= m) ?? m;
  });
  const aXa = (f: number) => (estado.bilateral ? AW / 2 + (f / tope) * (AW / 2 - 8) : 8 + (f / tope) * (AW - 16));
  const ALTO_RAYA = 0.5;
  $effect(() => {
    const ctx = analizador?.getContext('2d');
    if (!ctx) return;
    void [rayas, sonando, estado.bilateral, tope];
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, AW, AH);
    ctx.fillStyle = '#3a3560';
    for (let k = 1; k < 4; k++) ctx.fillRect(0, Math.round((BASE * k) / 4), AW, 1);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(4, BASE, AW - 8, 1);
    if (estado.bilateral) ctx.fillRect(AW / 2, 4, 1, BASE - 4);
    // Callado, las rayas se ven tenues: es lo que sonaría.
    ctx.globalAlpha = sonando ? 1 : 0.35;
    for (const r of rayas) {
      const x = Math.round(aXa(r.f));
      const h = Math.min(BASE - 4, (r.alto / ALTO_RAYA) * (BASE - 6));
      ctx.fillStyle = '#3ee0d0';
      ctx.fillRect(x - 1, BASE - h, 3, h);
      ctx.fillRect(x - 2, BASE - h - 1, 5, 2);
    }
    ctx.globalAlpha = 1;
  });
  /** Los valores encima de las rayas, sin encimarse: si dos rayas quedan muy juntas, solo la primera lleva número. */
  const etiquetas = $derived.by(() => {
    let ultima = -Infinity;
    return [...rayas]
      .sort((a, b) => a.f - b.f)
      .filter((r) => {
        const x = aXa(r.f) * 2;
        if (x - ultima < 34) return false;
        ultima = x;
        return true;
      });
  });
  const marcasA = $derived(estado.bilateral ? [-tope, 0, tope] : [0, tope / 2, tope]);
  const nombreF = (f: number) => (Math.abs(f) >= 1000 ? `${numero(f / 1000, 1)}k` : numero(f, Math.abs(f) < 10 && f % 1 ? 1 : 0));
</script>

<!-- La pantalla redonda y la tira, en el marco del fasorscopio. -->
<div class="pantalla fosforo" data-ancla="fasorscopio.pantalla">
  <canvas bind:this={pantalla} width={PW} height={PW}></canvas>
  <span class="eje re">Re</span>
  <span class="eje im">Im (j)</span>
  {#if estado.lenta}<span class="lenta">cámara lenta · ×{lentitud < 1 ? `1/${numero(1 / lentitud)}` : '1'}</span>{/if}
</div>
<div class="tira fosforo" data-ancla="fasorscopio.tira" data-lado="abajo">
  <canvas bind:this={tira} width={PW} height={TH}></canvas>
  <span class="ahora">ahora</span>
  <span class="ventana">↓ {ventana >= 1 ? `${numero(ventana, 1)} s` : `${numero(ventana * 1000, ventana < 0.01 ? 1 : 0)} ms`}</span>
  <span class="zoom">
    <button type="button" onclick={() => cambiarVentana(0.5)} aria-label="Tira más corta">−</button>
    <button type="button" onclick={() => cambiarVentana(2)} aria-label="Tira más larga">+</button>
    {#if ventanaFija !== null}<button type="button" onclick={() => (ventanaFija = null)}>auto</button>{/if}
  </span>
</div>

<!-- La pizarra: la fórmula en vivo. -->
<div class="pizarra" data-ancla="formula" data-lado="abajo">
  {#each formula as l, k (k)}<span class="linea" class:suena={k === formula.length - 1}>{@html l}</span>{/each}
</div>

<!-- El frente de perillas. -->
<div class="tablero">
  <div class="pestanas" role="tablist" aria-label="Fasores">
    {#each estado.fasores as f, k (k)}
      <button type="button" role="tab" class="pestana" aria-selected={estado.elegido === k} style:--color={COLORES[k]} onclick={() => elegir(k)}>
        <span class="punto" class:apagado={!f.encendido}></span>FASOR {k + 1}
      </button>
    {/each}
  </div>

  <div class="perillas">
    <div class="palanca-con-nombre">
      <button type="button" class="palanca" class:abajo={!elegido.encendido} aria-pressed={elegido.encendido} data-ancla="fasorscopio.encendido" onclick={() => fijar({ encendido: !elegido.encendido }, 'fasorscopio.encendido')} aria-label="Encender o apagar el fasor {estado.elegido + 1}"><span></span></button>
      <span class="etiqueta">ENCENDIDO</span>
      <span class="lectura">{elegido.encendido ? 'sí' : 'no'}</span>
    </div>
    <div data-ancla="fasorscopio.giro">
      <Perilla valor={aPerilla(elegido.f)} paso={0.004} etiqueta="GIRO" lectura={elegido.f < 10 ? `${numero(elegido.f, elegido.f % 1 ? 2 : 0)} Hz` : hercios(elegido.f)} oncambio={(v) => fijar({ f: aGiro(v) }, 'fasorscopio.giro')} />
      <input
        class="exacto"
        type="number"
        min={F_MIN}
        max={F_MAX}
        step="any"
        value={elegido.f}
        aria-label="Vueltas por segundo (Hz), exacto"
        onchange={(e) => {
          const v = Number(e.currentTarget.value);
          if (Number.isFinite(v) && v > 0) fijar({ f: Math.min(F_MAX, Math.max(F_MIN, v)) }, 'fasorscopio.giro');
        }}
      />
    </div>
    <div data-ancla="fasorscopio.largo">
      <Perilla valor={elegido.A / A_MAX} paso={0.02} etiqueta="LARGO" lectura="A = {numero(elegido.A, 2)}" oncambio={(v) => fijar({ A: Math.round(v * A_MAX * 100) / 100 }, 'fasorscopio.largo')} />
    </div>
    <div data-ancla="fasorscopio.fase">
      <Perilla valor={elegido.fase / 360} paso={1 / 72} etiqueta="FASE" lectura="φ = {numero(elegido.fase)}°" oncambio={(v) => fijar({ fase: Math.round(v * 72) * 5 }, 'fasorscopio.fase')} />
    </div>
    <div class="palanca-con-nombre">
      <button type="button" class="palanca" class:abajo={elegido.horario} aria-pressed={elegido.horario} data-ancla="fasorscopio.sentido" onclick={() => fijar({ horario: !elegido.horario }, 'fasorscopio.sentido')} aria-label="Sentido del giro"><span></span></button>
      <span class="etiqueta">SENTIDO</span>
      <span class="lectura">{elegido.horario ? '↻ horario' : '↺ antihorario'}</span>
    </div>
  </div>

  <div class="botones">
    <button type="button" class="boton-laton" data-ancla="fasorscopio.conjugado" aria-pressed={estado.conjugado} onclick={() => alternar('conjugado', 'fasorscopio.conjugado')}>
      <span class="lucecita ambar" class:encendida={estado.conjugado}></span>CONJUGADO
    </button>
    <button type="button" class="boton-laton" data-ancla="fasorscopio.suma" aria-pressed={estado.suma} onclick={() => alternar('suma', 'fasorscopio.suma')}>
      <span class="lucecita ambar" class:encendida={estado.suma}></span>SUMA
    </button>
    <button type="button" class="boton-laton" data-ancla="fasorscopio.lateral" aria-pressed={estado.lateral} onclick={() => alternar('lateral', 'fasorscopio.lateral')}>
      <span class="lucecita ambar" class:encendida={estado.lateral}></span>LAMPARITA j
    </button>
    <button type="button" class="boton-laton" data-ancla="fasorscopio.camara_lenta" aria-pressed={estado.lenta} onclick={() => alternar('lenta', 'fasorscopio.camara_lenta')}>
      <span class="lucecita ambar" class:encendida={estado.lenta}></span>CÁMARA LENTA
    </button>
    <button type="button" class="boton-laton" data-ancla="fasorscopio.cero" onclick={desdeCero}>⟲ DESDE CERO</button>
    <button type="button" class="boton-laton" data-ancla="fasorscopio.parlante" aria-pressed={sonando} onclick={parlantito}>
      <span class="lucecita" class:encendida={sonando}></span>{sonando ? 'CALLAR' : 'PARLANTITO'}
    </button>
  </div>
  {#if graves}<p class="aviso-grave">Por debajo de 20 vueltas por segundo, el parlante no lo puede hacer oír.</p>{/if}
</div>

<!-- El analizador, en el televisor de pruebas. -->
<div class="analizador">
  <div class="cabecera">
    <span class="placa">ANALIZADOR</span>
    <button type="button" class="boton-laton caras" data-ancla="analizador.bilateral" aria-pressed={estado.bilateral} onclick={() => alternar('bilateral', 'analizador.bilateral')}>
      {estado.bilateral ? 'DOS CARAS' : 'UNA CARA'}
    </button>
  </div>
  <div class="mapa fosforo">
    <canvas bind:this={analizador} width={AW} height={AH}></canvas>
    {#each etiquetas as r (r.f)}
      <span class="valor" style:left="{aXa(r.f) * 2}px" style:top="{(BASE - Math.min(BASE - 4, (r.alto / ALTO_RAYA) * (BASE - 6))) * 2 - 18}px" class:tenue={!sonando}>{numero(r.alto, 2)}</span>
    {/each}
    {#each marcasA as m (m)}
      <span class="marca" style:left="{aXa(m) * 2}px">{nombreF(m)}</span>
    {/each}
  </div>
</div>

<div class="parlante">
  <Parlante {onaccion} />
</div>

<style>
  .pantalla {
    position: absolute;
    left: 232px;
    top: 68px;
    width: 400px;
    height: 400px;
  }
  .tira {
    position: absolute;
    left: 232px;
    top: 480px;
    width: 400px;
    height: 112px;
  }
  canvas {
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
  .eje {
    position: absolute;
    font-size: 13px;
    color: #8f8ab0;
  }
  .re {
    right: 10px;
    top: 206px;
  }
  .im {
    left: 210px;
    top: 6px;
  }
  .lenta {
    position: absolute;
    left: 10px;
    bottom: 8px;
    font-size: 13px;
    color: #ffd23f;
  }
  .ahora,
  .ventana {
    position: absolute;
    left: 6px;
    font-size: 12px;
    color: #8f8ab0;
  }
  .ahora {
    top: 2px;
  }
  .ventana {
    bottom: 2px;
  }
  .zoom {
    position: absolute;
    right: 4px;
    bottom: 4px;
    display: flex;
    gap: 4px;
  }
  .zoom button {
    min-width: 22px;
    height: 20px;
    border: 0;
    padding: 0 5px;
    background: #3a3560;
    color: #e8e6f5;
    font-size: 13px;
    cursor: pointer;
  }
  .pizarra {
    position: absolute;
    left: 692px;
    top: 80px;
    width: 484px;
    height: 148px;
    display: grid;
    align-content: start;
    gap: 4px;
    overflow: hidden;
    font-size: 15px;
    color: #eef0e6;
  }
  .linea {
    display: block;
    white-space: nowrap;
  }
  /* La suma de lo que suena puede ser larga: se parte en los «+». */
  .linea.suena {
    white-space: normal;
    font-size: 14px;
  }
  .tablero {
    position: absolute;
    left: 692px;
    top: 260px;
    width: 480px;
    display: grid;
    gap: 14px;
  }
  .pestanas {
    display: flex;
    gap: 10px;
  }
  .pestana {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    padding: 6px 10px;
    border: 0;
    background: #3a2a1c;
    color: #e8d9b0;
    font-family: var(--fuente-pixel);
    font-size: 10px;
    cursor: pointer;
    box-shadow: 0 0 0 2px var(--t-contorno);
  }
  .pestana[aria-selected='true'] {
    background: #12101f;
    box-shadow:
      0 0 0 2px var(--color),
      0 0 8px var(--color);
  }
  .punto {
    width: 10px;
    height: 10px;
    background: var(--color);
  }
  .punto.apagado {
    background: none;
    box-shadow: inset 0 0 0 2px var(--color);
  }
  .perillas {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .exacto {
    display: block;
    width: 72px;
    margin: 4px auto 0;
    padding: 1px 4px;
    border: 0;
    background: #12101f;
    color: #3ee0d0;
    font: 13px var(--fuente-texto);
    text-align: center;
    box-shadow: 0 0 0 2px var(--t-contorno);
  }
  .palanca-con-nombre {
    display: grid;
    justify-items: center;
    gap: 8px;
    width: 84px;
    padding-top: 4px;
  }
  .palanca-con-nombre .etiqueta {
    margin-top: 6px;
    font-family: var(--fuente-pixel);
    font-size: 8px;
    color: var(--t-contorno);
  }
  .palanca-con-nombre .lectura {
    margin-top: -4px;
    font-size: 14px;
    font-weight: 700;
    color: var(--t-contorno);
    white-space: nowrap;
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
  .botones {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px 12px;
  }
  .botones .boton-laton {
    justify-content: center;
    font-size: 9px;
  }
  .aviso-grave {
    margin: -4px 0 0;
    font-size: 13px;
    font-weight: 700;
    color: var(--t-contorno);
  }
  .analizador {
    position: absolute;
    left: 1244px;
    top: 136px;
    width: 268px;
    display: grid;
    gap: 6px;
  }
  .cabecera {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .caras {
    padding: 5px 8px;
    font-size: 8px;
  }
  .mapa {
    position: relative;
    width: 268px;
    height: 104px;
  }
  .valor {
    position: absolute;
    transform: translateX(-50%);
    font-size: 11px;
    color: #3ee0d0;
  }
  .valor.tenue {
    opacity: 0.45;
  }
  .marca {
    position: absolute;
    bottom: 1px;
    transform: translateX(-50%);
    font-size: 10px;
    color: #8f8ab0;
  }
  .parlante {
    position: absolute;
    left: 1244px;
    top: 296px;
    width: 264px;
  }
</style>
