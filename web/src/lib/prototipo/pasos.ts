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
  | { id: string; t: 'pedir'; modo: 'clic' | 'control'; ancla: string; pista?: string }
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

/** El nombre de una banderita: el título de su sección, sin paréntesis ni subtítulo. */
function nombreDeMarca(seccion: string | undefined, valor: string): string {
  if (!seccion) return valor;
  return seccion.split(/\s+\(|:/)[0].trim();
}

export function pasosDeEscena(guion: string, puestaMd?: string): Paso[] {
  const escena = leerEscena(guion);
  const puesta: Map<string, PuestaPaso> = puestaMd ? leerPuesta(puestaMd).pasos : new Map();
  const pasos: Paso[] = [];

  for (const p of escena.pasos) {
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
        // La puesta manda: da el ancla de un pedido de texto libre.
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
        pasos.push({ id: p.id, t: 'marca', nombre: nombreDeMarca(p.seccion, p.valor) });
        break;
    }

    if (inicio.foco === 'ninguno') pasos.push({ id: `${p.id}:foco`, t: 'mostrar', que: 'nada' });
  }
  return pasos;
}
