/**
 * El pip de M0-E09: un sonido corto que se puede mover, apretar o estirar y
 * dar vuelta. El mismo x(t) se dibuja en el osciloscopio y suena por el
 * parlante, así que lo que se ve y lo que se oye no pueden diferir.
 *
 * x(t): 0,4 s, de 300 a 1200 Hz (cada vez más agudo), amplitud 0,5; arranca
 * de golpe (con un fundido de unos milisegundos, sin chasquido) y se va
 * apagando. Las transformaciones son y(t) = x(s·a·(t − t₀)), con s = ±1
 * (dar vuelta), a de 0,5 a 2 (apretar o estirar) y t₀ de −0,6 a 0,6 s (mover):
 * así apretar encoge el pip hacia la línea del cero y dar vuelta lo refleja en
 * ella (M0-E09, observaciones 2 y 11).
 */

export const PIP = { dura: 0.4, f0: 300, f1: 1200, a: 0.5 } as const;

/** La pantalla del osciloscopio con el pip: de −1 a +1 s, recorrida en 2 s. */
export const VENTANA_PIP = { desde: -1, hasta: 1 } as const;

const FUNDIDO = 0.004;
/** Constante de la caída: al final, el pip suena a un quinto de su arranque. */
const CAIDA = PIP.dura / Math.log(5);

/** Contorno del pip en el instante t (0 fuera de él). */
export function contornoPip(t: number): number {
  if (t < 0 || t > PIP.dura) return 0;
  const entrada = Math.min(1, t / FUNDIDO);
  const salida = Math.min(1, (PIP.dura - t) / FUNDIDO);
  return PIP.a * entrada * salida * Math.exp(-t / CAIDA);
}

/** Frecuencia del pip en su instante t: sube en línea recta de f0 a f1. */
export const frecuenciaPip = (t: number) => PIP.f0 + ((PIP.f1 - PIP.f0) * t) / PIP.dura;

/** x(t): el pip tal cual. */
export function pip(t: number): number {
  const c = contornoPip(t);
  if (!c) return 0;
  const fase = 2 * Math.PI * (PIP.f0 * t + ((PIP.f1 - PIP.f0) * t * t) / (2 * PIP.dura));
  return c * Math.sin(fase);
}

export interface Transformacion {
  /** Mover: t₀, en segundos. */
  mover: number;
  /** Apretar (más de 1) o estirar (menos de 1). */
  apretar: number;
  /** Dar vuelta: x(−t). */
  vuelta: boolean;
}

export const SIN_CAMBIOS: Transformacion = { mover: 0, apretar: 1, vuelta: false };

/** El instante del pip original que suena en el instante t de la pantalla. */
export const tiempoOriginal = (t: number, { mover, apretar, vuelta }: Transformacion) => (vuelta ? -1 : 1) * apretar * (t - mover);

/** y(t) = x(±a(t − t₀)). */
export const pipTransformado = (t: number, tr: Transformacion) => pip(tiempoOriginal(t, tr));
export const contornoTransformado = (t: number, tr: Transformacion) => contornoPip(tiempoOriginal(t, tr));

/** Dónde queda el pip en la pantalla: de qué instante a qué instante. */
export function extension({ mover, apretar, vuelta }: Transformacion): { desde: number; hasta: number } {
  const largo = PIP.dura / apretar;
  return vuelta ? { desde: mover - largo, hasta: mover } : { desde: mover, hasta: mover + largo };
}

/** Las muestras de la ventana entera, de −1 a +1 s: lo que suena con cada clic en «tocar». */
export function muestrasVentana(tr: Transformacion, frecuenciaMuestreo: number): Float32Array {
  const n = Math.round((VENTANA_PIP.hasta - VENTANA_PIP.desde) * frecuenciaMuestreo);
  const muestras = new Float32Array(n);
  const { desde, hasta } = extension(tr);
  const k0 = Math.max(0, Math.floor((desde - VENTANA_PIP.desde) * frecuenciaMuestreo));
  const k1 = Math.min(n, Math.ceil((hasta - VENTANA_PIP.desde) * frecuenciaMuestreo) + 1);
  for (let k = k0; k < k1; k++) muestras[k] = pipTransformado(VENTANA_PIP.desde + k / frecuenciaMuestreo, tr);
  return muestras;
}

const numero = (x: number) => x.toLocaleString('es-CO', { maximumFractionDigits: 2 });

/**
 * La fórmula de una transformación, en TeX: x(t), x(t − 0,5), x(2t), x(−t),
 * o la mezcla, x(−2(t − 0,3)).
 */
export function formulaPip({ mover, apretar, vuelta }: Transformacion): string {
  const t0 = Math.round(mover * 100) / 100;
  const a = Math.round(apretar * 100) / 100;
  const coma = (s: string) => s.replace(/,/g, '{,}');
  const dentro = t0 === 0 ? 't' : `(t ${t0 > 0 ? '-' : '+'} ${coma(numero(Math.abs(t0)))})`;
  const factor = a === 1 ? '' : coma(numero(a));
  let arg = factor ? `${factor}${dentro}` : dentro;
  if (vuelta) arg = `-${arg}`;
  // Con un solo término sin paréntesis propios, x(t − 0,5) no lleva paréntesis dobles.
  if (arg.startsWith('(') && arg.endsWith(')') && !factor && !vuelta) arg = arg.slice(1, -1);
  return `x(${arg})`;
}
