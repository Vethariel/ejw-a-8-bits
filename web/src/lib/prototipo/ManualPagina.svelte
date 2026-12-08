<script lang="ts">
  import katex from 'katex';
    import type { PaginaManual } from './manual';
  import { Pincel, TALLER as T } from './pixel';

  // Una página del manual, abierta sobre la mesa: papel con la esquina
  // doblada (si Stereo la dobló), la idea, la fórmula, el dibujo y la cita
  // impresa. Cada parte es un ancla para las anotaciones del guion.
  let {
    pagina,
    doblada = true,
    oncerrar,
    onpasar,
    margen,
  }: {
    pagina: PaginaManual;
    doblada?: boolean;
    oncerrar?: () => void;
    onpasar?: () => void;
    /** Lo que Stereo apuntó a lápiz en la copia del estudiante (M0-E11-79: su franja). */
    margen?: string;
  } = $props();

  let dibujo: HTMLCanvasElement | undefined = $state();
  $effect(() => {
    const ctx = dibujo?.getContext('2d');
    if (!ctx) return;
    const p = new Pincel(ctx);
    ctx.clearRect(0, 0, 88, 44);
    if (pagina.dibujo === 'latas') {
      // El teléfono de latas, con dos flechitas que entran en la cuerda.
      p.disco(6, 24, 3, T.tinta);
      p.rect(12, 17, 10, 14, T.tinta);
      p.rect(13, 18, 8, 12, T.papel);
      p.rect(22, 24, 44, 1, T.tinta);
      p.rect(66, 17, 10, 14, T.tinta);
      p.rect(67, 18, 8, 12, T.papel);
      p.disco(82, 24, 3, T.tinta);
      p.linea(36, 8, 40, 22, T.sello);
      p.linea(52, 40, 48, 26, T.sello);
      return;
    }
    if (pagina.dibujo === 'ventanitas') {
      // Las cuatro ventanitas: columnas continua / discreta; filas analógica / digital.
      const onda = (t: number) => 5 * Math.sin(2 * Math.PI * 1.2 * t) + 2 * Math.sin(2 * Math.PI * 3 * t + 1);
      const pegada = (v: number) => Math.round(v / 3) * 3;
      [0, 1].forEach((fila) =>
        [0, 1].forEach((col) => {
          const x0 = 4 + col * 44;
          const y0 = 11 + fila * 22;
          p.rect(x0, y0 - 9, 38, 19, T.tinta);
          p.rect(x0 + 1, y0 - 8, 36, 17, T.papel);
          for (let k = 0; k < 36; k++) {
            if (col === 1 && k % 4) continue;
            const v = onda(k / 36);
            p.px(x0 + 1 + k, Math.round(y0 - (fila ? pegada(v) : v)), T.sello);
          }
        }),
      );
      return;
    }
    if (pagina.dibujo === 'franja') {
      // El mapa de frecuencias con una oreja sobre la franja y, a cada lado, una onda sin oreja (M0-E11-48).
      p.rect(2, 36, 84, 1, T.tinta);
      p.rect(26, 14, 36, 22, T.sello);
      p.rect(27, 15, 34, 20, T.papel);
      p.disco(44, 24, 7, T.tinta);
      p.disco(44, 24, 5, T.papel);
      p.disco(45, 24, 3, T.tinta);
      p.disco(45, 24, 2, T.papel);
      for (let x = 2; x < 22; x++) p.px(x, 26 + Math.round(4 * Math.sin(x / 3)), T.tinta);
      for (let x = 66; x < 86; x++) p.px(x, 26 + Math.round(3 * Math.sin(x * 1.6)), T.tinta);
      return;
    }
    if (pagina.dibujo === 'pip') {
      // El pip en sus tres versiones: movido, apretado y dado vuelta, cada uno junto a su línea del cero.
      const pip = (x0: number, largo: number, alReves: boolean) => {
        for (let k = 0; k < largo; k++) {
          const t = alReves ? largo - 1 - k : k;
          const alto = Math.max(1, Math.round(9 * Math.exp(-t / (largo / 1.6))));
          p.rect(x0 + k, 22 - alto, 1, 2 * alto, k % 2 ? T.tinta : T.sello);
        }
      };
      p.rect(4, 8, 1, 28, T.tinta);
      pip(10, 16, false);
      p.rect(32, 8, 1, 28, T.tinta);
      pip(33, 8, false);
      p.rect(82, 8, 1, 28, T.tinta);
      pip(66, 16, true);
      return;
    }
    // Una oreja junto a una escalera de barritas, cada una más alta que la anterior.
    p.disco(16, 22, 13, T.tinta);
    p.disco(16, 22, 11, T.papel);
    p.disco(17, 22, 7, T.tinta);
    p.disco(17, 22, 5, T.papel);
    p.rect(14, 30, 4, 6, T.tinta);
    for (let k = 0; k < 5; k++) {
      const alto = 6 + k * 6;
      p.rect(38 + k * 9, 40 - alto, 6, alto, k === 4 ? T.sello : T.tinta);
    }
  });
</script>

<div class="pagina" class:doblada role="dialog" aria-label={pagina.titulo}>
  <h3>{pagina.titulo}</h3>
  <div class="formula" data-ancla="manual.pagina.formula" data-lado="der">{@html katex.renderToString(pagina.formula, { throwOnError: false })}</div>
  <p class="cuenta" data-ancla="manual.pagina.recuadro" data-lado="der">{pagina.ideas[0]}</p>
  <div class="abajo">
    <canvas bind:this={dibujo} width="88" height="44" data-ancla="manual.pagina.dibujo" data-lado="der"></canvas>
    <ul data-ancla={pagina.nota ? 'manual.pagina.ideas' : 'manual.pagina.nota'} data-lado="der">
      {#each pagina.ideas.slice(1) as idea (idea)}
        <li>{idea}</li>
      {/each}
    </ul>
  </div>
  {#if pagina.nota && doblada}
    <!-- La nota a mano en el margen, subrayada dos veces: la letra es de Stereo. -->
    <p class="nota-mano" data-ancla="manual.pagina.nota" data-lado="izq">{pagina.nota}</p>
  {/if}
  {#if margen}
    <p class="nota-mano lapiz" data-ancla="manual.pagina.margen" data-lado="izq">{margen}</p>
  {/if}
  <p class="cita">Para seguir leyendo: {pagina.cita}</p>
  {#if onpasar}
    <button type="button" class="boton-laton pasar" onclick={onpasar}>Otra página</button>
  {/if}
  {#if oncerrar}
    <button type="button" class="boton-laton cerrar" onclick={oncerrar}>Cerrar</button>
  {/if}
</div>

<style>
  .pagina {
    position: absolute;
    left: 240px;
    top: 118px;
    width: 760px;
    padding: 30px 40px 22px;
    background: #efe2bd;
    color: var(--t-tinta);
    box-shadow:
      0 0 0 4px #2a1a10,
      inset 0 0 0 2px #c4b088,
      10px 12px 0 4px rgb(0 0 0 / 0.35);
    z-index: 5;
    animation: abrir 0.35s steps(4);
  }
  @keyframes abrir {
    from {
      clip-path: inset(0 100% 0 0);
    }
  }
  /* La esquina doblada por Stereo, arriba a la derecha. */
  .doblada::after {
    content: '';
    position: absolute;
    right: 0;
    top: 0;
    width: 44px;
    height: 44px;
    background: linear-gradient(225deg, #2a1a10 50%, #c4b088 50%);
  }
  h3 {
    margin: 0 0 16px;
    font-family: var(--fuente-pixel);
    font-size: 15px;
    font-weight: 400;
  }
  .formula {
    display: inline-block;
    font-size: 26px;
    margin-bottom: 10px;
  }
  .cuenta {
    display: inline-block;
    margin: 0 0 14px;
    padding: 6px 12px;
    font-size: 21px;
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--t-tinta);
  }
  .abajo {
    display: flex;
    gap: 22px;
    align-items: center;
  }
  canvas {
    width: 176px;
    height: 88px;
    image-rendering: pixelated;
  }
  ul {
    margin: 0;
    padding-left: 20px;
    font-size: 19px;
    display: grid;
    gap: 6px;
  }
  .cita {
    margin: 16px 0 0;
    font-size: 15px;
    font-style: italic;
    color: #5a4e44;
  }
  .nota-mano {
    position: absolute;
    right: 28px;
    top: 64px;
    width: 190px;
    margin: 0;
    font-family: 'Comic Sans MS', 'Segoe Print', cursive;
    font-size: 16px;
    color: #2a3a8a;
    text-decoration: underline double;
    transform: rotate(4deg);
  }
  .nota-mano.lapiz {
    color: #4a4a4a;
    text-decoration: none;
  }
  .cerrar {
    position: absolute;
    right: 24px;
    bottom: 18px;
  }
  .pasar {
    position: absolute;
    right: 140px;
    bottom: 18px;
  }
</style>
