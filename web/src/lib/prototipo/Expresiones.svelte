<script lang="ts">
  import { onMount } from 'svelte';
  import { Pincel } from './pixel';
  import { dibujarStereo, type Mirada, type Ojos } from './stereo';

  // Hoja de revisión: la cabeza de Stereo ampliada ×8 con cada expresión de
  // los ojos y cada dirección de la mirada. Fuera de la ficción.
  const EXPRESIONES: [Ojos, string, string][] = [
    ['normal', 'Normal', 'Escucha, explica'],
    ['brillantes', 'Brillantes', 'Ilusión, orgullo; con la perilla en la mano, la señal del trato'],
    ['estrellas', 'Estrellas', 'La emoción grande: «lo mejor», el sueño de los dos canales'],
    ['feliz', 'Feliz', 'Saluda, celebra, se avergüenza con cariño'],
    ['tierno', 'Tierno', 'Ternura, nostalgia dulce, «me alegra que hayas llegado»'],
    ['risa', 'Risa', 'Se ríe de sí mismo; saltan mientras habla'],
    ['sorpresa', 'Sorpresa', 'Se le escapa algo, se da cuenta, espera una respuesta'],
    ['duda', 'Duda', 'Algo no cuadra; antes de abrir el manual'],
    ['entornados', 'Entornados', 'Concentrado, serio o cómplice'],
    ['guino', 'Guiño', 'Un secreto, «eso lo dejamos para después»'],
    ['triste', 'Triste', 'Una pena pequeña: la consola muda, el canal que nunca cupo'],
    ['apagados', 'Apagados', 'La foto de la consola anterior: bajan de brillo'],
  ];
  const MIRADAS: Mirada[] = ['frente', 'izq', 'der', 'arriba', 'abajo', 'arribaDer', 'abajoDer', 'abajoIzq'];

  let lienzos: HTMLCanvasElement[] = $state([]);
  let miradas: HTMLCanvasElement[] = $state([]);

  onMount(() => {
    let id = 0;
    const cuadro = (t: number) => {
      const cabeza = (c: HTMLCanvasElement | undefined, ojos: Ojos, mirada: Mirada) => {
        const ctx = c?.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, 30, 22);
        dibujarStereo(new Pincel(ctx), -5, 1, { pose: 'quieto', ojos, mirada, mejillas: false, hablando: true, t });
      };
      EXPRESIONES.forEach(([o], k) => cabeza(lienzos[k], o, 'frente'));
      MIRADAS.forEach((m, k) => cabeza(miradas[k], 'normal', m));
      id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  });
</script>

<div class="hoja-ojos">
  <h2 class="placa">LOS OJOS DE STEREO</h2>
  <div class="rejilla">
    {#each EXPRESIONES as [o, nombre, uso], k (o)}
      <figure>
        <canvas bind:this={lienzos[k]} width="30" height="22"></canvas>
        <figcaption><strong>{nombre}</strong><span>{uso}</span></figcaption>
      </figure>
    {/each}
  </div>
  <h3 class="placa">MIRADA</h3>
  <div class="fila">
    {#each MIRADAS as m, k (m)}
      <figure class="chica">
        <canvas bind:this={miradas[k]} width="30" height="22"></canvas>
        <figcaption><strong>{m}</strong></figcaption>
      </figure>
    {/each}
  </div>
</div>

<style>
  .hoja-ojos {
    position: absolute;
    inset: 0;
    padding: 56px 64px;
    background: #2a1a10;
    overflow: hidden;
  }
  h2,
  h3 {
    margin: 0 0 18px;
    font-weight: 400;
  }
  h3 {
    margin-top: 18px;
  }
  .rejilla {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 14px 18px;
  }
  figure {
    margin: 0;
    display: grid;
    gap: 6px;
    justify-items: center;
    text-align: center;
  }
  canvas {
    width: 150px;
    height: 110px;
    image-rendering: pixelated;
  }
  figcaption {
    display: grid;
    gap: 2px;
    color: var(--t-papel);
    font-size: 13px;
    line-height: 1.3;
  }
  figcaption strong {
    font-family: var(--fuente-pixel);
    font-size: 10px;
    font-weight: 400;
    color: var(--t-laton-claro);
  }
  .fila {
    display: flex;
    gap: 22px;
  }
  .chica canvas {
    width: 120px;
    height: 88px;
  }
</style>
