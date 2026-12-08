<script lang="ts">
  import { audioTaller } from './audio';
  import type { EstadoOsciloscopio } from './taller';

  // El reto de reconocer de M0-E12-31: cuatro ventanitas con la misma onda,
  // dibujada de cuatro maneras, y bajo cada una dos interruptores: «continua /
  // discreta» (el cuándo) y «analógica / digital» (el cuánto). El motor dice
  // la retroalimentación de cada ventanita con lo que deja en estado.reconocido.
  let { estado, x, y }: { estado: EstadoOsciloscopio & { reconocido?: { grupo: string; claves: string[] }[] }; x: number; y: number } = $props();

  type Tiempo = 'continua' | 'discreta';
  type Valores = 'analogica' | 'digital';
  const VERDAD: Record<string, [Tiempo, Valores]> = {
    lisa: ['continua', 'analogica'],
    'puntitos-libres': ['discreta', 'analogica'],
    escalera: ['continua', 'digital'],
    'puntitos-en-rayitas': ['discreta', 'digital'],
  };
  const NOMBRES: Record<Tiempo | Valores, string> = { continua: 'continua', discreta: 'discreta', analogica: 'analógica', digital: 'digital' };

  // Una onda más caprichosa que el tono (M0-E12-30), entre −0,3 y 0,3.
  const onda = (t: number) => 0.17 * Math.sin(2 * Math.PI * 1.3 * t) + 0.09 * Math.sin(2 * Math.PI * 3.1 * t + 1) + 0.04 * Math.sin(2 * Math.PI * 6.7 * t + 2);
  const pegada = (v: number) => Math.max(-0.3, Math.min(0.3, Math.round(v / 0.1) * 0.1));
  const PUNTOS = 16;

  const W = 150;
  const H = 54;
  const aY = (v: number) => H / 2 - (v / 0.32) * (H / 2 - 3);

  function dibujar(lienzo: HTMLCanvasElement, tipo: string) {
    const ctx = lienzo.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, H);
    // Las mismas siete rayitas tenues en las cuatro.
    ctx.fillStyle = 'rgb(255 210 63 / 0.3)';
    for (let k = -3; k <= 3; k++) ctx.fillRect(0, Math.round(aY(k * 0.1)), W, 1);
    ctx.fillStyle = '#8f8ab0';
    ctx.fillRect(0, Math.round(aY(0)), W, 1);
    ctx.fillStyle = '#3ee0d0';
    if (tipo === 'lisa' || tipo === 'escalera') {
      ctx.strokeStyle = '#3ee0d0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= W; px++) {
        const v = onda(px / W);
        const yy = aY(tipo === 'escalera' ? pegada(v) : v);
        if (px === 0) ctx.moveTo(px, yy);
        else ctx.lineTo(px, yy);
      }
      ctx.stroke();
    } else {
      for (let k = 0; k < PUNTOS; k++) {
        const t = (k + 0.5) / PUNTOS;
        const v = tipo === 'puntitos-en-rayitas' ? pegada(onda(t)) : onda(t);
        const px = Math.round(t * W);
        const yy = Math.round(aY(v));
        const y0 = Math.round(aY(0));
        ctx.fillRect(px, Math.min(yy, y0), 1, Math.abs(yy - y0));
        ctx.fillRect(px - 1, yy - 1, 3, 3);
      }
    }
  }
  function lienzo(nodo: HTMLCanvasElement, tipo: string) {
    dibujar(nodo, tipo);
  }

  /** Lo que el motor dirá de cada ventanita, en el orden de la pantalla; primero, la del tiempo. */
  function evaluar() {
    const c = estado.clasificacion ?? {};
    estado.reconocido = (estado.ventanitas ?? []).map((grupo) => {
      const [t, v] = VERDAD[grupo];
      const marca = c[grupo] ?? { tiempo: null, valores: null };
      const claves: string[] = [];
      // Sin decidir cuenta como la otra opción: Stereo explica la que es.
      if (marca.tiempo !== t) claves.push(`marca-${t === 'continua' ? 'discreta' : 'continua'}`);
      if (marca.valores !== v) claves.push(`marca-${v === 'analogica' ? 'digital' : 'analogica'}`);
      return { grupo, claves: claves.length ? claves : ['acierto'] };
    });
  }
  $effect(() => {
    void JSON.stringify(estado.clasificacion);
    evaluar();
  });

  function marcar(grupo: string, campo: 'tiempo' | 'valores', valor: string) {
    if (estado.ventanitasReveladas) return;
    audioTaller.clic(true);
    const c = (estado.clasificacion ??= {});
    const actual = c[grupo] ?? { tiempo: null, valores: null };
    c[grupo] = { ...actual, [campo]: valor };
  }
  const bien = (grupo: string, campo: 'tiempo' | 'valores') => estado.clasificacion?.[grupo]?.[campo] === VERDAD[grupo][campo === 'tiempo' ? 0 : 1];
</script>

<div class="ventanitas" data-ancla="osciloscopio.ventanitas" style:left="{x}px" style:top="{y}px">
  {#each estado.ventanitas ?? [] as grupo (grupo)}
    <div class="ventanita">
      <canvas width={W} height={H} use:lienzo={grupo}></canvas>
      {#each [['tiempo', 'continua', 'discreta'], ['valores', 'analogica', 'digital']] as [campo, a, b] (campo)}
        {@const c = campo as 'tiempo' | 'valores'}
        <div class="interruptor" class:acierto={estado.ventanitasReveladas && bien(grupo, c)} class:error={estado.ventanitasReveladas && !bien(grupo, c)}>
          {#each [a, b] as op (op)}
            <button type="button" aria-pressed={estado.clasificacion?.[grupo]?.[c] === op} onclick={() => marcar(grupo, c, op)}>{NOMBRES[op as Tiempo | Valores]}</button>
          {/each}
        </div>
      {/each}
      {#if estado.ventanitasReveladas}
        <span class="clasificacion">{NOMBRES[VERDAD[grupo][0]]} y {NOMBRES[VERDAD[grupo][1]]}</span>
      {/if}
    </div>
  {/each}
</div>

<style>
  .ventanitas {
    position: absolute;
    width: 624px;
    height: 360px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    padding: 6px;
    box-sizing: border-box;
    background: #2a1a10;
    z-index: 2;
  }
  .ventanita {
    position: relative;
    display: grid;
    align-content: start;
    gap: 4px;
    padding: 4px;
    background: #3a2a1c;
    box-shadow: inset 0 0 0 2px #c9a03a;
  }
  canvas {
    width: 300px;
    height: 108px;
    image-rendering: pixelated;
  }
  .interruptor {
    display: flex;
    gap: 4px;
  }
  .interruptor button {
    flex: 1;
    padding: 2px 4px;
    border: 0;
    background: #5a4a3a;
    color: #e8e6f5;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .interruptor button[aria-pressed='true'] {
    background: #ffd23f;
    color: #12101f;
  }
  .interruptor.acierto button[aria-pressed='true'] {
    background: #3ee0a0;
  }
  .interruptor.error button[aria-pressed='true'],
  .interruptor.error {
    animation: parpadeo 0.5s steps(2) 6;
  }
  @keyframes parpadeo {
    50% {
      opacity: 0.3;
    }
  }
  .clasificacion {
    position: absolute;
    right: 8px;
    top: 8px;
    padding: 0 6px;
    font-size: 13px;
    font-weight: 700;
    color: #12101f;
    background: #e8e6f5;
  }
</style>
