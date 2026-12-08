/**
 * La modulación delta del módulo 7 (Lathi, sec. 5.6): a cada muestra, un bit
 * dice si la escalera sube o baja un escalón E. No hay sobrecarga de pendiente
 * mientras |ṁ(t)| < E·f_s (ec. 5.49).
 */
import { butterworth, filtrar } from './filtros';

export interface Delta {
  /** Un bit por muestra: 1 sube, 0 baja. */
  bits: Uint8Array;
  /** La escalera, a la tasa f_s. */
  escalera: Float32Array;
  /** La señal original muestreada a f_s (para comparar). */
  x: Float32Array;
}

/** Lee x (a la tasa f_m) en el instante t, interpolando. */
function leer(x: ArrayLike<number>, fm: number, t: number): number {
  const p = t * fm;
  const i = Math.floor(p);
  const f = p - i;
  return (x[i] ?? 0) * (1 - f) + (x[i + 1] ?? x[i] ?? 0) * f;
}

/** Modula x (a f_m) con escalón E a la tasa f_s. */
export function modularDelta(x: ArrayLike<number>, fm: number, fs: number, E: number): Delta {
  const N = Math.floor((x.length / fm) * fs);
  const bits = new Uint8Array(N);
  const escalera = new Float32Array(N);
  const xs = new Float32Array(N);
  let y = 0;
  for (let n = 0; n < N; n++) {
    const v = leer(x, fm, n / fs);
    xs[n] = v;
    const b = v >= y ? 1 : 0;
    y += b ? E : -E;
    bits[n] = b;
    escalera[n] = y;
  }
  return { bits, escalera, x: xs };
}

/**
 * El receptor: la escalera, sostenida a la tasa f_m y pasada por un pasa bajas
 * (adelante y atrás, sin retraso) con corte `fc`.
 */
export function reconstruirDelta(escalera: Float32Array, fs: number, fm: number, largo: number, fc: number): Float32Array {
  const y = new Float64Array(largo);
  for (let m = 0; m < largo; m++) y[m] = escalera[Math.min(escalera.length - 1, Math.floor((m / fm) * fs))];
  if (fc >= fm / 2) return Float32Array.from(y);
  const s = butterworth('pasa-bajas', 4, fc, fm);
  const ida = filtrar(s, y).reverse();
  return Float32Array.from(filtrar(s, ida).reverse());
}

/** Dónde hay sobrecarga: la pendiente pide más de un escalón por muestra. */
export function sobrecarga(x: Float32Array, E: number): Uint8Array {
  const z = new Uint8Array(x.length);
  for (let n = 1; n < x.length; n++) z[n] = Math.abs(x[n] - x[n - 1]) > E ? 1 : 0;
  return z;
}

/** Dónde hay ruido granular: la señal casi quieta y la escalera yendo y viniendo. */
export function granular(d: Delta, E: number): Uint8Array {
  const z = new Uint8Array(d.bits.length);
  for (let n = 2; n < d.bits.length; n++) {
    const quieta = Math.abs(d.x[n] - d.x[n - 1]) < E / 4;
    const vaivien = d.bits[n] !== d.bits[n - 1] && d.bits[n - 1] !== d.bits[n - 2];
    z[n] = quieta && vaivien ? 1 : 0;
  }
  return z;
}

/** SNR en dB entre una señal y su copia aproximada. */
export function snr(x: ArrayLike<number>, y: ArrayLike<number>, desde = 0): number {
  let s = 0;
  let e = 0;
  for (let k = desde; k < Math.min(x.length, y.length); k++) {
    s += x[k] * x[k];
    e += (x[k] - y[k]) ** 2;
  }
  return 10 * Math.log10(s / Math.max(1e-30, e));
}
