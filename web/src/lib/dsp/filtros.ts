/**
 * Los filtros del banco del módulo 4 (Lathi, sec. 3.4 y 3.5). Los prácticos
 * son digitales: secciones de segundo orden (y una de primero si el orden es
 * impar), diseñadas con la transformación bilineal y la frecuencia
 * predistorsionada, de modo que el Butterworth de orden n cae −3 dB justo en
 * f_c. Con los mismos coeficientes se oye, se dibuja H(f) y se calcula h[n].
 */

/** y[n] = b0 x[n] + b1 x[n−1] + b2 x[n−2] − a1 y[n−1] − a2 y[n−2]. */
export interface Seccion {
  b: [number, number, number];
  a: [number, number];
}

export type TipoFiltro = 'pasa-bajas' | 'pasa-altas' | 'pasa-banda';

const normalizar = (b0: number, b1: number, b2: number, a0: number, a1: number, a2: number): Seccion => ({
  b: [b0 / a0, b1 / a0, b2 / a0],
  a: [a1 / a0, a2 / a0],
});

function primerOrden(tipo: 'pasa-bajas' | 'pasa-altas', fc: number, fs: number): Seccion {
  const K = Math.tan((Math.PI * fc) / fs);
  const a1 = (K - 1) / (K + 1);
  return tipo === 'pasa-bajas' ? { b: [K / (1 + K), K / (1 + K), 0], a: [a1, 0] } : { b: [1 / (1 + K), -1 / (1 + K), 0], a: [a1, 0] };
}

function segundoOrden(tipo: 'pasa-bajas' | 'pasa-altas', fc: number, fs: number, Q: number): Seccion {
  const w0 = (2 * Math.PI * fc) / fs;
  const c = Math.cos(w0);
  const al = Math.sin(w0) / (2 * Q);
  return tipo === 'pasa-bajas'
    ? normalizar((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al)
    : normalizar((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al);
}

/** Butterworth de orden n (el banco usa de 1 a 8; el muestreador, 16): Q_k = 1/(2 sen((2k−1)π/(2n))). */
export function butterworth(tipo: 'pasa-bajas' | 'pasa-altas', n: number, fc: number, fs: number): Seccion[] {
  const s: Seccion[] = [];
  for (let k = 1; k <= Math.floor(n / 2); k++) s.push(segundoOrden(tipo, fc, fs, 1 / (2 * Math.sin(((2 * k - 1) * Math.PI) / (2 * n)))));
  if (n % 2) s.push(primerOrden(tipo, fc, fs));
  return s;
}

/** Un filtro práctico del banco: el pasa banda es un pasa altas en f₁ seguido de un pasa bajas en f₂. */
export function filtroPractico(tipo: TipoFiltro, n: number, fc: number, fs: number, octavas = 1): Seccion[] {
  if (tipo !== 'pasa-banda') return butterworth(tipo, n, fc, fs);
  const [f1, f2] = bordesBanda(fc, octavas, fs);
  return [...butterworth('pasa-altas', n, f1, fs), ...butterworth('pasa-bajas', n, f2, fs)];
}

/** Los bordes de una banda de `octavas` centrada (en escala logarítmica) en fc. */
export function bordesBanda(fc: number, octavas: number, fs: number): [number, number] {
  return [fc / Math.pow(2, octavas / 2), Math.min(fs * 0.45, fc * Math.pow(2, octavas / 2))];
}

/** Una banda del ecualizador (Audio EQ Cookbook, «peaking»): ganancia en dB alrededor de f₀. */
export function campana(f0: number, ganancia: number, fs: number, Q = 1): Seccion {
  const A = Math.pow(10, ganancia / 40);
  const w0 = (2 * Math.PI * f0) / fs;
  const c = Math.cos(w0);
  const al = Math.sin(w0) / (2 * Q);
  return normalizar(1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A);
}

/** H(f) de la cascada, como número complejo. */
export function respuesta(secciones: readonly Seccion[], f: number, fs: number): { re: number; im: number } {
  const w = (2 * Math.PI * f) / fs;
  let re = 1;
  let im = 0;
  for (const { b, a } of secciones) {
    // z^{-1} = e^{-jw}
    const c1 = Math.cos(w);
    const s1 = -Math.sin(w);
    const c2 = Math.cos(2 * w);
    const s2 = -Math.sin(2 * w);
    const nr = b[0] + b[1] * c1 + b[2] * c2;
    const ni = b[1] * s1 + b[2] * s2;
    const dr = 1 + a[0] * c1 + a[1] * c2;
    const di = a[0] * s1 + a[1] * s2;
    const d = dr * dr + di * di;
    const hr = (nr * dr + ni * di) / d;
    const hi = (ni * dr - nr * di) / d;
    const r = re * hr - im * hi;
    im = re * hi + im * hr;
    re = r;
  }
  return { re, im };
}

/** Pasa una señal por la cascada (en un arreglo nuevo). */
export function filtrar(secciones: readonly Seccion[], x: ArrayLike<number>): Float64Array {
  let y = Float64Array.from(x);
  for (const { b, a } of secciones) {
    const salida = new Float64Array(y.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let n = 0; n < y.length; n++) {
      const v = b[0] * y[n] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2;
      x2 = x1;
      x1 = y[n];
      y2 = y1;
      y1 = v;
      salida[n] = v;
    }
    y = salida;
  }
  return y;
}

/** La respuesta al impulso h[n] de la cascada, en `largo` muestras. */
export function respuestaImpulso(secciones: readonly Seccion[], largo: number): Float64Array {
  const d = new Float64Array(largo);
  d[0] = 1;
  return filtrar(secciones, d);
}

const sinc = (x: number) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

/**
 * La respuesta al impulso del filtro ideal en t (segundos): no es causal, se
 * extiende hacia atrás y hacia adelante sin fin (Lathi, sec. 3.5).
 * Pasa bajas: 2f_c·sinc(2f_c t). Pasa altas: δ(t) menos eso (aquí sin la δ).
 * Pasa banda: la diferencia de dos pasa bajas.
 */
export function impulsoIdeal(tipo: TipoFiltro, t: number, fc: number, fs: number, octavas = 1): number {
  const pb = (f: number) => 2 * f * sinc(2 * f * t);
  if (tipo === 'pasa-bajas') return pb(fc);
  if (tipo === 'pasa-altas') return -pb(fc);
  const [f1, f2] = bordesBanda(fc, octavas, fs);
  return pb(f2) - pb(f1);
}

/** |H(f)| del ideal: 1 en la banda que pasa y 0 fuera. */
export function magnitudIdeal(tipo: TipoFiltro, f: number, fc: number, fs: number, octavas = 1): number {
  if (tipo === 'pasa-bajas') return f < fc ? 1 : 0;
  if (tipo === 'pasa-altas') return f > fc ? 1 : 0;
  const [f1, f2] = bordesBanda(fc, octavas, fs);
  return f > f1 && f < f2 ? 1 : 0;
}

/**
 * Las muestras del ideal recortado a `mitad` segundos a cada lado y corrido
 * esa misma mitad para volverlo causal: lo que hace el convolucionador.
 */
export function impulsoIdealDiscreto(tipo: TipoFiltro, fc: number, fs: number, mitad: number, octavas = 1): Float32Array {
  const M = Math.round(mitad * fs);
  const h = new Float32Array(2 * M + 1);
  for (let n = 0; n <= 2 * M; n++) h[n] = impulsoIdeal(tipo, (n - M) / fs, fc, fs, octavas) / fs;
  if (tipo === 'pasa-altas') h[M] += 1;
  return h;
}
