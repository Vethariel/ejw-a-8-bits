/**
 * De la escena y su puesta en escena a los pasos que entiende el prototipo.
 *
 * El texto sale del guion (docs/guion/<módulo>/<escena>.md) y cómo se ve, de
 * su puesta (docs/guion/puesta/<escena>.md). Así el prototipo juega la escena
 * aprobada tal cual, sin copiarla.
 */
import { leerEscena } from '#lib/guion/lector.ts';
import { clasificarPedido } from '#lib/guion/validar.ts';
import { claveDeVoz } from '#lib/guion/voz.ts';
import type { Nodo } from '#lib/guion/tipos.ts';
import { leerPuesta, type Directiva, type Mirada, type Ojos, type Pose, type PuestaPaso } from '#lib/guion/puesta.ts';

/** Un cambio de los ojos en un punto del paso (en: fracción de 0 a 1). */
export interface Momento {
  en: number;
  ojos?: Ojos;
  mira?: Mirada;
  mejillas?: boolean;
}

/** Con qué expresión empieza un paso, hacia dónde mira y qué cambia después. */
export interface Expresion {
  ojos?: Ojos;
  mira?: Mirada;
  momentos?: Momento[];
}

/** Una opción de un reto. */
export interface Opcion {
  clave: string;
  texto: string;
  /** El guion la marca con «# correcta». */
  correcta: boolean;
}

/** Lo que dice Stereo según la respuesta: una o varias claves, su texto y su audio. */
export interface Respuesta {
  claves: string[];
  texto: string;
  voz: string;
}

export type Paso =
  | ({ id: string; t: 'dialogo'; texto: string; pose?: Pose } & Expresion)
  | ({ id: string; t: 'gesto'; pose?: Pose; mejillas?: boolean } & Expresion)
  /** Espera a que el estudiante toque un ancla (clic) o mueva un control. */
  /**
   * Espera a que el estudiante toque un ancla (clic), mueva un control, pause
   * la escena o vuelva a la banderita anterior. Los dos últimos son retos de
   * entorno: cumplidos una vez, no se vuelven a pedir (M0-E03, observación 4).
   */
  | {
      id: string;
      t: 'pedir';
      modo: 'clic' | 'control' | 'pausa' | 'marca-anterior' | 'ajuste' | 'ab';
      ancla: string;
      pista?: string;
      /** Un control con meta («= 440»): sigue cuando llega cerca de ese valor. */
      meta?: number;
      /** En modo ajuste: el reto que se evalúa al confirmar con «listo». */
      reto?: string;
      /** Se omite si el generador ya suena (puesta: «salvo: sonando»). */
      salvoSonando?: boolean;
      /** Se omite si el generador está callado (puesta: «salvo: callado»). */
      salvoCallado?: boolean;
    }
  /** Un reto: el estudiante elige una opción, o ajusta un control y confirma. */
  | {
      id: string;
      t: 'reto';
      mecanica: string;
      pregunta?: string;
      opciones: Opcion[];
      retro: Respuesta[];
      reaccion: Respuesta[];
      /** En ajustar o marcar: el control que se evalúa y los rangos de cada respuesta. */
      valor?: string;
      rangos?: { clave: string; desde: number; hasta: number }[];
      /** Los rangos son proporciones de este control, medido después (puesta: «relativo»). */
      relativo?: string;
      /** Retroalimentaciones agrupadas por ventanita (M0-E12-31): lisa → acierto, marca-discreta… */
      grupos?: Record<string, Respuesta[]>;
      /** En comparar A/B: el control, las dos versiones y la que se busca (la segunda de la puesta). */
      ab?: { control: string; valores: [number, number]; busca: number };
    }
  /** Stereo dice la retroalimentación (o la reacción) de lo que respondió el estudiante. */
  | ({ id: string; t: 'retro'; reto: string; grupo: 'retro' | 'reaccion' } & Expresion)
  /**
   * Una línea que cambia según la respuesta a un reto («dialogo: segun reto …»)
   * o según una decisión del estudiante («dialogo: segun {cancion}», M0-E13).
   */
  | ({ id: string; t: 'variante'; reto: string; variable?: string; variantes: Respuesta[] } & Expresion)
  /** Pone un control en un valor, de golpe o en dos segundos (puesta: fija, anima). */
  | { id: string; t: 'control'; ancla: string; valor: number; ms: number }
  /** Espera un clic para seguir, o uno de los botones con rótulo («listo»). */
  | { id: string; t: 'esperar'; rotulos: string[] }
  | { id: string; t: 'sonido'; nombre: string }
  | { id: string; t: 'accion'; que: string }
  | { id: string; t: 'mostrar'; que: string; pagina?: string }
  | { id: string; t: 'anotar'; ancla: string; texto: string }
  | { id: string; t: 'pausa'; s: number }
  | { id: string; t: 'marca'; nombre: string };

const mejillasDe = (d: Directiva) => (d.mejillas === undefined ? undefined : d.mejillas === 'sí');

function momento(en: number, d: Directiva): Momento {
  return { en, ojos: d.ojos as Ojos | undefined, mira: d.mira as Mirada | undefined, mejillas: mejillasDe(d) };
}

/**
 * Un título de sección sin su paréntesis, ni la pregunta que lo sigue: «La
 * pregunta: ¿qué va a tocar el juego?» queda en «La pregunta». Lo demás tras
 * los dos puntos se queda, porque distingue secciones («Predecir: subir la
 * frecuencia» y «Predecir: subir la amplitud»).
 */
const tituloCorto = (seccion: string) => seccion.split(/\s+\(/)[0].split(/:\s*¿/)[0].trim();

/**
 * El nombre de una banderita. Volver a una banderita sigue justo después de
 * su marca (M0-E03-21), así que se nombra por lo que viene: el título de la
 * sección siguiente si la marca cierra la suya; si no, su propio nombre.
 */
function nombreDeMarca(valor: string, actual: string | undefined, siguiente: string | undefined, ultima: boolean): string {
  if (ultima) return 'Final';
  if (siguiente && siguiente !== actual) return tituloCorto(siguiente);
  const nombre = valor.replace(/-/g, ' ');
  return nombre.charAt(0).toUpperCase() + nombre.slice(1);
}

/** Las claves de una respuesta: «a, c, d» son tres opciones; «lejos, vuelta muy larga (…)», una sola. */
function respuestas(base: string, nodos: Nodo[]): Respuesta[] {
  return nodos
    .filter((n) => n.citado)
    .map((n) => {
      const partes = n.clave.split(',').map((c) => c.trim());
      const claves = partes.every((c) => /^[a-z]$/.test(c)) ? partes : [claveDeVoz(n.clave)];
      return { claves, texto: n.valor, voz: `${base}-${claveDeVoz(n.clave)}` };
    });
}

/** Las retroalimentaciones agrupadas: una opción que agrupa otras (M0-E12-31: cada ventanita). */
function gruposDe(id: string, nodos: Nodo[]): Record<string, Respuesta[]> | undefined {
  const grupos = nodos.filter((n) => !n.citado && n.hijos.length);
  if (!grupos.length) return undefined;
  return Object.fromEntries(grupos.map((g) => [claveDeVoz(g.clave), respuestas(`${id}-retro-${claveDeVoz(g.clave)}`, g.hijos)]));
}

/** La meta de un pedido de control: «= 440» o «hasta 330» → 440 o 330. */
function metaDe(meta: string | undefined): number | undefined {
  const m = meta?.match(/^(?:=|hasta)\s*(-?\d+(?:[.,]\d+)?)/);
  return m ? Number(m[1].replace(',', '.')) : undefined;
}

export function pasosDeEscena(guion: string, puestaMd?: string): Paso[] {
  const escena = leerEscena(guion);
  const puesta: Map<string, PuestaPaso> = puestaMd ? leerPuesta(puestaMd).pasos : new Map();
  const pasos: Paso[] = [];
  /** El último reto de ajustar o marcar, para el pedido que lo confirma. */
  let ajuste: { id: string; valor: string } | null = null;

  escena.pasos.forEach((p, k) => {
    const tramos = puesta.get(p.id)?.tramos ?? [];
    const inicio: Directiva = Object.assign({}, ...tramos.filter((t) => t.en === 0).map((t) => t.directiva));
    const expresion: Expresion = {
      ojos: inicio.ojos as Ojos | undefined,
      mira: inicio.mira as Mirada | undefined,
      momentos: tramos.filter((t) => t.en > 0).map((t) => momento(t.en, t.directiva)),
    };
    const cuerpo = { pose: inicio.pose as Pose | undefined, mejillas: mejillasDe(inicio), ...expresion };
    const tieneCuerpo = cuerpo.pose || cuerpo.ojos || cuerpo.mira || cuerpo.mejillas !== undefined || cuerpo.momentos?.length;

    for (const [k, efecto] of (inicio.efecto?.split('+') ?? []).entries()) pasos.push({ id: `${p.id}:efecto${k}`, t: 'accion', que: efecto });
    for (const [clave, ms] of [
      ['fija', 0],
      ['anima', 2000],
    ] as const) {
      const v = inicio[clave]?.match(/^(.+)=(.+)$/);
      if (v) pasos.push({ id: `${p.id}:${clave}`, t: 'control', ancla: v[1], valor: Number(v[2]), ms });
    }

    switch (p.tipo) {
      case 'dialogo': {
        if (p.citado) {
          pasos.push({ id: p.id, t: 'dialogo', texto: p.valor, pose: cuerpo.pose, ...expresion });
          break;
        }
        const segun = p.valor.match(/^segun reto (\S+)$/);
        if (segun) pasos.push({ id: p.id, t: 'variante', reto: segun[1], variantes: respuestas(p.id, p.hijos), ...expresion });
        const variable = p.valor.match(/^segun \{([a-z_]+)\}$/);
        if (variable) pasos.push({ id: p.id, t: 'variante', reto: '', variable: variable[1], variantes: respuestas(p.id, p.hijos), ...expresion });
        // «segun respuesta» llega con su escena.
        break;
      }
      case 'reto': {
        const hijo = (c: string) => p.hijos.find((h) => h.clave === c);
        const opciones = (hijo('opciones')?.hijos ?? []).map((o) => ({ clave: o.clave, texto: o.valor, correcta: /^correcta/.test(o.comentario ?? '') }));
        const rangos = tramos.find((t) => t.directiva.valor)?.directiva;
        const ab = inicio.ab?.match(/^(.+)=(.+)\/(.+)$/);
        pasos.push({
          id: p.id,
          t: 'reto',
          mecanica: p.valor.split(/\s+/)[0],
          pregunta: hijo('pregunta')?.valor,
          opciones,
          retro: respuestas(`${p.id}-retro`, hijo('retro')?.hijos ?? []),
          reaccion: respuestas(`${p.id}-reaccion`, hijo('reaccion')?.hijos ?? []),
          valor: rangos?.valor,
          rangos: rangos?.rangos,
          relativo: rangos?.relativo,
          grupos: gruposDe(p.id, hijo('retro')?.hijos ?? []),
          ab: ab ? { control: ab[1], valores: [Number(ab[2]), Number(ab[3])], busca: Number(ab[3]) } : undefined,
        });
        ajuste = rangos?.valor ? { id: p.id, valor: rangos.valor } : null;
        break;
      }
      case 'retro':
      case 'reaccion': {
        const reto = p.valor.match(/^reto (\S+)$/)?.[1];
        if (reto) pasos.push({ id: p.id, t: 'retro', reto, grupo: p.tipo, ...expresion });
        break;
      }
      case 'gesto':
        pasos.push({ id: p.id, t: 'gesto', ...cuerpo });
        break;
      case 'accion':
        if (tieneCuerpo) pasos.push({ id: p.id, t: 'gesto', ...cuerpo });
        break;
      case 'pedir': {
        // La puesta manda: da el ancla de un pedido de texto libre, o dice
        // que espera algo del motor.
        if (inicio.espera === 'pausa' || inicio.espera === 'marca-anterior') {
          const ancla = inicio.espera === 'pausa' ? 'pasos.pausa' : 'pasos.marca_anterior';
          pasos.push({ id: p.id, t: 'pedir', modo: inicio.espera, ancla });
          break;
        }
        // Un pedido en texto libre sobre el control del reto de ajustar en curso es ese ajuste
        // (M0-E10-50: el barrido se arranca, se detiene y se confirma con «listo»).
        if (inicio.ancla && ajuste?.valor === inicio.ancla) {
          pasos.push({ id: p.id, t: 'pedir', modo: 'ajuste', ancla: inicio.ancla, reto: ajuste.id });
          break;
        }
        if (inicio.ancla) {
          const pista = p.valor.charAt(0).toUpperCase() + p.valor.slice(1);
          pasos.push({ id: p.id, t: 'pedir', modo: 'clic', ancla: inicio.ancla, pista });
          break;
        }
        const salvoSonando = inicio.salvo === 'sonando' || undefined;
        const salvoCallado = inicio.salvo === 'callado' || undefined;
        for (const pedido of clasificarPedido(p.valor)) {
          if (pedido.tipo === 'clic') pasos.push({ id: p.id, t: 'pedir', modo: 'clic', ancla: pedido.ancla, salvoSonando, salvoCallado });
          // «clic en «Empezamos»» (M0-E15-48): un botón con rótulo en el cuadro.
          else if (pedido.tipo === 'botones') pasos.push({ id: p.id, t: 'esperar', rotulos: pedido.rotulos });
          else if (pedido.tipo === 'ab') {
            // «Oír A y B, y elegir» justo después de un reto lo resuelve el propio reto;
            // «oír A y B» suelto espera a que se oigan las dos otra vez (M0-E08-43).
            if (pasos[pasos.length - 1]?.t !== 'reto') pasos.push({ id: p.id, t: 'pedir', modo: 'ab', ancla: 'ab' });
          }
          else if (pedido.tipo === 'marcar' && ajuste?.valor.startsWith(`${pedido.herramienta}.`))
            // Marcar en la gráfica y confirmar con «listo» (M0-E07-25).
            pasos.push({ id: p.id, t: 'pedir', modo: 'ajuste', ancla: ajuste.valor, reto: ajuste.id });
          else if (pedido.tipo === 'control') {
            // La puesta manda si da la meta en número.
            const meta = inicio.meta !== undefined ? Number(inicio.meta.replace(',', '.')) : metaDe(pedido.meta);
            // El control del último reto de ajustar, sin meta: se mueve y se confirma con «listo».
            if (meta === undefined && !pedido.meta && ajuste?.valor === pedido.ancla && inicio.meta === undefined)
              pasos.push({ id: p.id, t: 'pedir', modo: 'ajuste', ancla: pedido.ancla, reto: ajuste.id });
            else pasos.push({ id: p.id, t: 'pedir', modo: 'control', ancla: pedido.ancla, meta });
          }
        }
        break;
      }
      case 'esperar':
        pasos.push({ id: p.id, t: 'esperar', rotulos: [...p.valor.matchAll(/«([^»]+)»/g)].map((m) => m[1]) });
        break;
      case 'sonido':
        if (inicio.sonido) pasos.push({ id: p.id, t: 'sonido', nombre: inicio.sonido });
        break;
      case 'mostrar':
        pasos.push({ id: p.id, t: 'mostrar', que: p.valor, pagina: inicio.pagina });
        break;
      case 'anotar': {
        const m = p.valor.match(/^(\S+)\s+"(.*)"$/);
        if (m) pasos.push({ id: p.id, t: 'anotar', ancla: m[1], texto: m[2] });
        break;
      }
      case 'pausa':
        pasos.push({ id: p.id, t: 'pausa', s: Number.parseFloat(p.valor.replace(',', '.')) || 1 });
        break;
      case 'marca':
        pasos.push({ id: p.id, t: 'marca', nombre: nombreDeMarca(p.valor, p.seccion, escena.pasos[k + 1]?.seccion, k === escena.pasos.length - 1) });
        break;
    }

    if (inicio.foco === 'ninguno') pasos.push({ id: `${p.id}:foco`, t: 'mostrar', que: 'nada' });
  });
  return pasos;
}
