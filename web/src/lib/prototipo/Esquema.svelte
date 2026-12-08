<script lang="ts">
  import { audioTaller } from './audio';
  import { FILAS, type EstadoEditor, type Nota } from './cancion';

  // Los planos de la EJW-8 (M0-E14): el viaje de la canción, de la partitura
  // a la oreja de quien juega, dibujado a lápiz; en el margen, el teléfono de
  // latas. Dos retos se hacen sobre el plano: poner las cinco etiquetas
  // (M0-E14-27) y marcar con zigzags dónde se puede deformar o ensuciar la
  // canción (M0-E14-43). Lo que dirá Stereo queda en estado.multiples.
  type Dibujo = 'partitura' | 'chip' | 'cable' | 'parlante' | 'oreja';
  type Parte = 'fuente' | 'transmisor' | 'canal' | 'receptor' | 'destino';
  type Estado = EstadoEditor & {
    rollo?: boolean;
    esquema?: boolean;
    partituraEnPlano?: boolean;
    latas?: Parte[];
    peligros?: boolean;
    etiquetas?: Partial<Record<Dibujo, Parte>>;
    etiquetasReveladas?: boolean;
    zigzag?: Dibujo[];
    zigzagRevelado?: boolean;
    siluetas?: boolean;
    lapiz?: boolean;
    primeraSilueta?: boolean;
    multiples?: Record<string, string[]>;
    pedido?: string | null;
  };
  let { estado, onaccion }: { estado: Estado; onaccion: (ancla: string) => void } = $props();

  const ORDEN: Dibujo[] = ['partitura', 'chip', 'cable', 'parlante', 'oreja'];
  const VERDAD: Record<Dibujo, Parte> = { partitura: 'fuente', chip: 'transmisor', cable: 'canal', parlante: 'receptor', oreja: 'destino' };
  const PARTES: Parte[] = ['fuente', 'transmisor', 'canal', 'receptor', 'destino'];

  const poniendo = $derived(estado.pedido === 'esquema.etiquetas');
  const marcando = $derived(estado.pedido === 'esquema.zigzag');
  let elegida = $state<Parte | null>(null);

  /** Lo que dirá Stereo de las etiquetas: los errores típicos en el orden del viaje, sin repetir (M0-E14-27). */
  function evaluarEtiquetas(): string[] {
    const e = estado.etiquetas ?? {};
    if (ORDEN.every((d) => e[d] === VERDAD[d])) return ['acierto'];
    const claves: string[] = [];
    if (e.chip === 'fuente') claves.push('fuente-en-el-chip');
    if (e.chip === 'receptor' || e.parlante === 'transmisor') claves.push('transmisor-y-receptor-cambiados');
    if (e.parlante === 'destino' || e.oreja === 'receptor') claves.push('receptor-y-destino-cambiados');
    if (e.cable !== 'canal' && ORDEN.some((d) => e[d] === 'canal')) claves.push('canal-fuera-del-cable');
    return claves.length ? claves : ['cualquier-otra-mezcla'];
  }
  /** Primero el resultado; luego, cada parte de más en el orden del viaje (M0-E14-43). */
  function evaluarZigzag(): string[] {
    const z = new Set(estado.zigzag ?? []);
    const claves: string[] = [];
    if (z.has('cable') && z.has('parlante') && !z.has('partitura') && !z.has('oreja')) claves.push('logrado');
    else {
      if (!z.has('cable')) claves.push('falta-el-canal');
      if (!z.has('parlante')) claves.push('falta-el-receptor');
      if (z.has('partitura')) claves.push('marca-la-fuente');
    }
    if (z.has('chip')) claves.push('marca-el-transmisor');
    if (z.has('oreja') && !claves.includes('logrado')) claves.push('marca-el-destino');
    return claves;
  }
  $effect(() => {
    void [JSON.stringify(estado.etiquetas), JSON.stringify(estado.zigzag)];
    estado.multiples = { 'esquema.etiquetas': evaluarEtiquetas(), 'esquema.zigzag': evaluarZigzag() };
  });

  function tocarDibujo(d: Dibujo) {
    if (poniendo && elegida) {
      audioTaller.clic(true);
      const e = { ...(estado.etiquetas ?? {}) };
      for (const k of ORDEN) if (e[k] === elegida) delete e[k];
      e[d] = elegida;
      estado.etiquetas = e;
      elegida = null;
    } else if (marcando) {
      audioTaller.clic(true);
      const z = new Set(estado.zigzag ?? []);
      if (z.has(d)) z.delete(d);
      else z.add(d);
      estado.zigzag = [...z];
    }
  }

  const etiquetaDe = (d: Dibujo) => (estado.etiquetasReveladas ? VERDAD[d] : estado.etiquetas?.[d]);
  const bien = (d: Dibujo) => estado.etiquetas?.[d] === VERDAD[d];
  const zigzagVisible = (d: Dibujo) => (estado.zigzagRevelado ? d === 'cable' || d === 'parlante' || (d === 'chip' && estado.zigzag?.includes('chip')) : estado.zigzag?.includes(d));

  // La canción en pixelitos, copiada al rectángulo de la partitura (M0-E14-10).
  const notas = $derived((estado.cancion?.notas ?? []).filter((n: Nota) => n.voz !== 'percusion'));
  const yNota = (n: Nota) => (n.voz === 'melodia' ? 40 - (n.fila / FILAS.melodia.midi.length) * 32 : 74 - (n.fila / FILAS.bajo.midi.length) * 22);
  const NOMBRE: Record<Parte, string> = { fuente: 'fuente', transmisor: 'transmisor', canal: 'canal', receptor: 'receptor', destino: 'destino' };
</script>

{#if estado.esquema && !estado.placa}
  <div class="plano" role="group" aria-label="Los planos de la EJW-8">
    <span class="titulo">EJW-8 · el viaje</span>
    <svg class="flechas" viewBox="0 0 1060 300" aria-hidden="true">
      <defs>
        <marker id="punta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#3a3a5a" /></marker>
      </defs>
      <path d="M150,120 L190,120" stroke="#3a3a5a" stroke-width="2.5" marker-end="url(#punta)" />
      <path d="M440,120 L470,120" stroke="#3a3a5a" stroke-width="2.5" marker-end="url(#punta)" />
      <path d="M520,120 C560,60 590,190 630,110 S690,150 720,120" stroke="#2a2a2a" stroke-width="5" fill="none" />
      <path d="M840,120 L880,120" stroke="#3a3a5a" stroke-width="2.5" marker-end="url(#punta)" />
      <path d="M120,250 C90,210 80,180 80,160" stroke="#3a3a5a" stroke-width="2" stroke-dasharray="6 5" fill="none" marker-end="url(#punta)" />
      <path d="M160,262 C260,262 330,230 330,200" stroke="#3a3a5a" stroke-width="2" stroke-dasharray="6 5" fill="none" marker-end="url(#punta)" />
    </svg>

    <!-- Los cinco dibujos del recorrido, en el orden del plano. -->
    {#each ORDEN as d (d)}
      <button
        type="button"
        class="dibujo {d}"
        class:activo={(poniendo && elegida) || marcando}
        data-ancla="esquema.{d}"
        onclick={() => tocarDibujo(d)}
        aria-label={d}
      >
        {#if d === 'partitura'}
          {#if estado.partituraEnPlano}
            <svg viewBox="0 0 100 80" class="pixeles">
              {#each notas as n (`${n.voz}${n.fila}${n.paso}`)}<rect x={n.paso * 6 + 2} y={yNota(n)} width={6 * (n.largo ?? 1) - 1} height="3" fill="#3a3a5a" />{/each}
            </svg>
          {:else}
            <span class="interrogacion">?</span>
          {/if}
        {:else if d === 'chip'}
          <span class="nombre">EJW-8 · chip</span>
          <div class="siluetas" class:resaltadas={estado.siluetas && !estado.primeraSilueta}>
            {#each { length: 8 } as _, k (k)}<span class="silueta" class:primera={estado.primeraSilueta && k === 0} class:atenuada={estado.primeraSilueta && k > 0} data-ancla={k === 0 ? 'esquema.primera' : undefined} style:animation-delay="{k * 0.25}s">?</span>{/each}
          </div>
          {#if estado.lapiz}<span class="lapiz-plano" title="El lápiz de Stereo, para ti"></span>{/if}
        {:else if d === 'cable'}
          <span class="mono">mono</span>
        {:else if d === 'parlante'}
          <span class="tele"><span class="circulo"></span></span>
        {:else}
          <span class="oreja">◖</span><span class="muneco">☻</span>
        {/if}
        {#if etiquetaDe(d)}
          <span class="etiqueta" class:bien={estado.etiquetasReveladas && bien(d)} class:corregida={estado.etiquetasReveladas && !bien(d)}>{NOMBRE[etiquetaDe(d)!]}</span>
        {/if}
        {#if zigzagVisible(d)}
          <span class="zigzag" class:repasado={estado.zigzagRevelado}>〰〰</span>
          {#if estado.zigzagRevelado}<span class="entra">↘ ruido y distorsión</span>{/if}
        {/if}
      </button>
    {/each}

    <!-- La cinta de casete de la esquina, unida con flechas punteadas. -->
    <span class="casete" data-ancla="esquema.casete"><span></span><span></span></span>

    <!-- El teléfono de latas del margen, con los nombres que Stereo va diciendo. -->
    <div class="latas" data-ancla="esquema.latas" data-lado="izq">
      <svg viewBox="0 0 260 70" aria-hidden="true">
        <circle cx="24" cy="40" r="6" fill="#3a3a5a" />
        <rect x="40" y="28" width="22" height="26" fill="none" stroke="#3a3a5a" stroke-width="2.5" />
        <path d="M62,41 Q130,{estado.peligros ? 52 : 38} 198,41" stroke="#3a3a5a" stroke-width="1.5" fill="none" />
        <rect x="198" y="28" width="22" height="26" fill="none" stroke="#3a3a5a" stroke-width="2.5" />
        <circle cx="236" cy="40" r="6" fill="#3a3a5a" />
      </svg>
      {#each [['fuente', 0, 0], ['transmisor', 22, 66], ['canal', 112, 14], ['receptor', 172, 66], ['destino', 214, 0]] as [parte, x, y] (parte)}
        {#if estado.latas?.includes(parte as Parte)}<span class="nombre-lata" style:left="{x}px" style:top="{y}px">{parte}</span>{/if}
      {/each}
      {#if estado.peligros}
        <span class="peligro">distorsión: cambia la forma · ruido: se le suma algo ajeno</span>
      {/if}
    </div>

    {#if poniendo}
      <!-- Las cinco etiquetas: se elige una y se toca su dibujo. -->
      <div class="bandeja" data-ancla="esquema.etiquetas">
        {#each PARTES as p (p)}
          <button type="button" class="etiqueta suelta" aria-pressed={elegida === p} class:usada={Object.values(estado.etiquetas ?? {}).includes(p)} onclick={() => (elegida = elegida === p ? null : p)}>{p}</button>
        {/each}
      </div>
    {:else if marcando}
      <span class="bandeja ayuda" data-ancla="esquema.zigzag">Toca un dibujo para marcarlo con un zigzag; otro toque lo borra.</span>
    {/if}
  </div>
{:else if estado.rollo}
  <!-- El rollo de los planos, todavía enrollado: sujeta tú esa punta. -->
  <button type="button" class="rollo" data-ancla="planos.punta" onclick={() => onaccion('planos.punta')} aria-label="Sujetar la punta del rollo"></button>
{/if}

<style>
  .plano {
    position: absolute;
    left: 592px;
    top: 112px;
    transform: scale(0.88);
    transform-origin: 0 0;
    width: 1080px;
    height: 400px;
    background: #efe0b0;
    background-image: repeating-linear-gradient(0deg, transparent 0 23px, rgb(120 100 60 / 0.12) 23px 24px);
    box-shadow:
      0 0 0 3px #8a7a5a,
      8px 10px 0 3px rgb(0 0 0 / 0.35);
    font-family: 'Comic Sans MS', 'Segoe Print', cursive;
    color: #3a3a5a;
    z-index: 3;
    animation: desenrollar 0.5s steps(6);
  }
  @keyframes desenrollar {
    from {
      clip-path: inset(0 100% 0 0);
    }
  }
  .titulo {
    position: absolute;
    left: 20px;
    top: 10px;
    font-size: 18px;
    text-decoration: underline;
  }
  .flechas {
    position: absolute;
    left: 10px;
    top: 40px;
    width: 1060px;
    height: 300px;
    pointer-events: none;
  }
  .dibujo {
    position: absolute;
    top: 100px;
    height: 125px;
    border: 2.5px solid #3a3a5a;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: default;
  }
  .dibujo.activo {
    cursor: pointer;
  }
  .dibujo.activo:hover {
    background: rgb(255 210 63 / 0.25);
  }
  .partitura {
    left: 30px;
    width: 125px;
  }
  .interrogacion {
    font-size: 64px;
  }
  .pixeles {
    width: 110px;
    height: 90px;
  }
  .chip {
    left: 200px;
    width: 250px;
    display: grid;
    align-content: start;
    gap: 4px;
    padding: 6px;
  }
  .nombre {
    font-size: 13px;
  }
  .siluetas {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
  }
  .silueta {
    height: 34px;
    border: 2px dashed #3a3a5a;
    font-size: 18px;
  }
  .resaltadas .silueta {
    animation: resaltar 0.4s steps(2) 2 both;
  }
  @keyframes resaltar {
    50% {
      background: rgb(255 210 63 / 0.6);
    }
  }
  .silueta.primera {
    background: rgb(255 210 63 / 0.55);
    border-style: solid;
  }
  .silueta.atenuada {
    opacity: 0.35;
  }
  .lapiz-plano {
    position: absolute;
    left: -8px;
    bottom: -18px;
    width: 70px;
    height: 8px;
    background: linear-gradient(90deg, #2a2a2a 0 8px, #e8c860 8px 60px, #d08080 60px);
    transform: rotate(-12deg);
  }
  .cable {
    left: 500px;
    width: 230px;
    border-style: none;
  }
  .mono {
    position: absolute;
    left: -16px;
    top: -14px;
    font-size: 16px;
  }
  .parlante {
    left: 740px;
    width: 110px;
  }
  .tele {
    display: block;
    margin: 10px auto 0;
    width: 70px;
    height: 56px;
    border: 2.5px solid #3a3a5a;
    position: relative;
  }
  .circulo {
    position: absolute;
    right: -26px;
    top: 6px;
    width: 40px;
    height: 40px;
    border: 2.5px solid #b03a3a;
    border-radius: 50%;
  }
  .oreja {
    font-size: 48px;
  }
  .muneco {
    font-size: 40px;
  }
  .dibujo.oreja {
    left: 890px;
    width: 140px;
  }
  .etiqueta {
    position: absolute;
    left: 50%;
    bottom: -38px;
    transform: translateX(-50%) rotate(-3deg);
    padding: 2px 10px;
    background: #fff8dc;
    box-shadow: 0 0 0 2px #3a3a5a;
    font-size: 16px;
    white-space: nowrap;
  }
  .etiqueta.bien {
    box-shadow: 0 0 0 3px #2a2a2a;
  }
  .etiqueta.corregida {
    animation: parpadeo 0.4s steps(2) 5;
  }
  @keyframes parpadeo {
    50% {
      opacity: 0.2;
    }
  }
  .zigzag {
    position: absolute;
    left: 50%;
    top: -34px;
    transform: translateX(-50%);
    font-size: 22px;
    color: #6a6a6a;
    letter-spacing: -6px;
  }
  .zigzag.repasado {
    color: #2a2a2a;
    font-weight: 700;
  }
  .entra {
    position: absolute;
    right: -10px;
    top: -56px;
    font-size: 13px;
    white-space: nowrap;
  }
  .casete {
    position: absolute;
    left: 40px;
    top: 300px;
    width: 110px;
    height: 64px;
    border: 2.5px solid #3a3a5a;
    display: flex;
    justify-content: space-around;
    align-items: center;
  }
  .casete span {
    width: 22px;
    height: 22px;
    border: 2.5px solid #3a3a5a;
    border-radius: 50%;
  }
  .latas {
    position: absolute;
    right: 24px;
    top: 286px;
    width: 300px;
    height: 100px;
  }
  .latas svg {
    width: 260px;
    height: 70px;
  }
  .nombre-lata {
    position: absolute;
    font-size: 13px;
  }
  .peligro {
    position: absolute;
    left: -200px;
    bottom: -4px;
    font-size: 14px;
    white-space: nowrap;
  }
  .bandeja {
    position: absolute;
    left: 330px;
    top: 300px;
    display: flex;
    gap: 10px;
  }
  .bandeja.ayuda {
    font-size: 16px;
  }
  .etiqueta.suelta {
    position: static;
    transform: rotate(-2deg);
    border: 0;
    font: inherit;
    cursor: pointer;
  }
  .etiqueta.suelta[aria-pressed='true'] {
    box-shadow: 0 0 0 3px #ffd23f;
    background: #ffe98a;
  }
  .etiqueta.suelta.usada {
    opacity: 0.5;
  }
  .rollo {
    position: absolute;
    left: 760px;
    top: 380px;
    width: 300px;
    height: 34px;
    border: 0;
    border-radius: 17px;
    background: linear-gradient(#efe0b0, #c9b480 70%, #a8956a);
    box-shadow: 0 0 0 3px #8a7a5a;
    cursor: pointer;
    z-index: 3;
  }
</style>
