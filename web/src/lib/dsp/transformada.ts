/**
 * La transformada y la DFT de la mesa del módulo 3 (Lathi, sec. 3.1 a 3.9).
 */
import { fft } from './fft';

/** sinc(x) = sen(πx)/(πx), con sinc(0) = 1. */
export const sinc = (x: number) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

/**
 * Pulso rectangular de alto 1 y ancho τ, centrado en t₀:
 * X(f) = τ·sinc(fτ)·e^{−j2πft₀}. Devuelve el módulo con signo (τ·sinc(fτ)) y la fase de la exponencial.
 */
export function transformadaPulso(f: number, tau: number, t0: number): { re: number; im: number } {
  const a = tau * sinc(f * tau);
  const ang = -2 * Math.PI * f * t0;
  return { re: a * Math.cos(ang), im: a * Math.sin(ang) };
}

/**
 * El tren de esos pulsos con periodo T₀: Dₙ = (1/T₀)·X(n/T₀). Al crecer T₀ las
 * rayas se juntan, y T₀·Dₙ dibuja X(f): la serie se vuelve transformada.
 */
export function coeficientePulso(n: number, tau: number, t0: number, T0: number): { re: number; im: number } {
  const X = transformadaPulso(n / T0, tau, t0);
  return { re: X.re / T0, im: X.im / T0 };
}

/** El tren de pulsos en t (con T₀ = ∞, un pulso solo). */
export function valorTrenPulsos(t: number, tau: number, t0: number, T0: number): number {
  let d = t - t0;
  if (Number.isFinite(T0)) d -= Math.round(d / T0) * T0;
  return Math.abs(d) < tau / 2 ? 1 : 0;
}

/** Ventana de Hann de N muestras. */
export function hann(N: number): Float64Array {
  const w = new Float64Array(N);
  for (let n = 0; n < N; n++) w[n] = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / N);
  return w;
}

/**
 * La DFT de x (N potencia de 2), con ventana opcional. Devuelve los bins de
 * 0 a N/2 como amplitud de una sinusoide: |X_k|·2/Σw (y |X_0|/Σw en el 0), de
 * modo que un tono de amplitud A que cae en un bin marca A.
 */
export function binsDft(x: ArrayLike<number>, ventana?: Float64Array): Float64Array {
  const N = x.length;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  let suma = 0;
  for (let n = 0; n < N; n++) {
    const w = ventana ? ventana[n] : 1;
    re[n] = x[n] * w;
    suma += w;
  }
  fft(re, im);
  const bins = new Float64Array(N / 2 + 1);
  for (let k = 0; k <= N / 2; k++) bins[k] = (Math.hypot(re[k], im[k]) * (k === 0 || k === N / 2 ? 1 : 2)) / suma;
  return bins;
}

/** N muestras de una suma de tonos A·cos(2πfn/f_s). */
export function muestrasTonos(tonos: readonly { f: number; A: number }[], fs: number, N: number): Float64Array {
  const x = new Float64Array(N);
  for (let n = 0; n < N; n++) for (const { f, A } of tonos) x[n] += A * Math.cos((2 * Math.PI * f * n) / fs);
  return x;
}

/**
 * El espectro promedio de una señal larga (método de Welch): la DFT de muchos
 * trozos de N muestras con ventana de Hann, promediada en potencia. Devuelve
 * amplitudes por bin, de 0 a N/2.
 */
export function espectroPromedio(x: ArrayLike<number>, N = 4096): Float64Array {
  const w = hann(N);
  const suma = new Float64Array(N / 2 + 1);
  let cuantas = 0;
  const trozo = new Float64Array(N);
  for (let i = 0; i + N <= x.length; i += N) {
    for (let n = 0; n < N; n++) trozo[n] = x[i + n];
    const b = binsDft(trozo, w);
    for (let k = 0; k < b.length; k++) suma[k] += b[k] * b[k];
    cuantas++;
  }
  for (let k = 0; k < suma.length; k++) suma[k] = Math.sqrt(suma[k] / Math.max(1, cuantas));
  return suma;
}
