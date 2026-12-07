/**
 * De la escena y su puesta en escena a los pasos que entiende el prototipo.
 *
 * El texto sale del guion (docs/guion/<módulo>/<escena>.md) y cómo se ve, de
 * su puesta (docs/guion/puesta/<escena>.md). Así el prototipo juega la escena
 * aprobada tal cual, sin copiarla.
 */
import { leerEscena } from '#lib/guion/lector.ts';
import { clasificarPedido } from '#lib/guion/validar.ts';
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

export type Paso =
  | ({ id: string; t: 'dialogo'; texto: string; pose?: Pose } & Expresion)
  | ({ id: string; t: 'gesto'; pose?: Pose; mejillas?: boolean } & Expresion)
  /** Espera a que el estudiante toque un ancla (clic) o mueva un control. */
  /**
   * Espera a que el estudiante toque un ancla (clic), mueva un control, pause
   * la escena o vuelva a la banderita anterior. Los dos últimos son retos de
   * entorno: cumplidos una vez, no se vuelven a pedir (M0-E03, observación 4).
   */
  | { id: string; t: 'pedir'; modo: 'clic' | 'control' | 'pausa' | 'marca-anterior'; ancla: string; pista?: string }
  /** Espera un clic para seguir, o uno de los botones con rótulo («listo»). */
  | { id: string; t: 'esperar'; rotulos: string[] }
  | { id: string; t: 'sonido'; nombre: string }
  | { id: string; t: 'accion'; que: string }
  | { id: string; t: 'mostrar'; que: string }
  | { id: string; t: 'anotar'; ancla: string; texto: string }
  | { id: string; t: 'pausa'; s: number }
  | { id: string; t: 'marca'; nombre: string };

const mejillasDe = (d: Directiva) => (d.mejillas === undefined ? undefined : d.mejillas === 'sí');

function momento(en: number, d: Directiva): Momento {
  return { en, ojos: d.ojos as Ojos | undefined, mira: d.mira as Mirada | undefined, mejillas: mejillasDe(d) };
}

/** Un título de sección sin paréntesis ni subtítulo. */
const tituloCorto = (seccion: string) => seccion.split(/\s+\(|:/)[0].trim();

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

export function pasosDeEscena(guion: string, puestaMd?: string): Paso[] {
  const escena = leerEscena(guion);
  const puesta: Map<string, PuestaPaso> = puestaMd ? leerPuesta(puestaMd).pasos : new Map();
  const pasos: Paso[] = [];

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

    if (inicio.efecto) pasos.push({ id: `${p.id}:efecto`, t: 'accion', que: inicio.efecto });

    switch (p.tipo) {
      case 'dialogo':
        // Las variantes («segun …») llegan con el motor de retos.
        if (p.citado) pasos.push({ id: p.id, t: 'dialogo', texto: p.valor, pose: cuerpo.pose, ...expresion });
        break;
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
        if (inicio.ancla) {
          const pista = p.valor.charAt(0).toUpperCase() + p.valor.slice(1);
          pasos.push({ id: p.id, t: 'pedir', modo: 'clic', ancla: inicio.ancla, pista });
          break;
        }
        for (const pedido of clasificarPedido(p.valor))
          if (pedido.tipo === 'clic' || pedido.tipo === 'control') pasos.push({ id: p.id, t: 'pedir', modo: pedido.tipo, ancla: pedido.ancla });
        break;
      }
      case 'esperar':
        pasos.push({ id: p.id, t: 'esperar', rotulos: [...p.valor.matchAll(/«([^»]+)»/g)].map((m) => m[1]) });
        break;
      case 'sonido':
        if (inicio.sonido) pasos.push({ id: p.id, t: 'sonido', nombre: inicio.sonido });
        break;
      case 'mostrar':
        pasos.push({ id: p.id, t: 'mostrar', que: p.valor });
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
