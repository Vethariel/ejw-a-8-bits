/**
 * Series de Fourier de las formas del mezclador de armónicos (M2), en la
 * forma trigonométrica compacta de Lathi (sec. 2.8):
 *
 *   x(t) = C₀ + Σ Cₙ cos(nω₀t + θₙ),  con Cₙ ≥ 0.
 *
 * Todas las formas van de −1 a +1. El tiempo se da como fracción del periodo,
 * u = t/T₀, de 0 a 1.
 */

export type Forma = 'cuadrada' | 'triangular' | 'sierra' | 'pulso';

export interface Armonico {
  /** Cₙ, la amplitud (≥ 0). Para n = 0 es el valor medio C₀, con su signo. */
  C: number;
  /** θₙ, la fase, en radianes. */
  theta: number;
}

const PI = Math.PI;
const MEDIO = PI / 2;

/**
 * El armónico n de una forma. `ciclo` es el ciclo de trabajo del pulso
 * (fracción del periodo en +1), centrado en t = 0.
 *
 * - Cuadrada (+1 la primera mitad): (4/π) Σ impares sen(nω₀t)/n.
 * - Triangular (sube desde 0, pico en T₀/4): (8/π²) Σ impares (−1)^((n−1)/2) sen(nω₀t)/n².
 * - Sierra (sube de −1 a +1, cero en t = 0): (2/π) Σ (−1)^(n+1) sen(nω₀t)/n.
 * - Pulso: C₀ = 2d − 1 y aₙ = (4/(πn)) sen(πnd), en cosenos.
 */
export function armonico(forma: Forma, n: number, ciclo = 0.5): Armonico {
  if (n === 0) return { C: forma === 'pulso' ? 2 * ciclo - 1 : 0, theta: 0 };
  switch (forma) {
    case 'cuadrada':
      return n % 2 ? { C: 4 / (PI * n), theta: -MEDIO } : { C: 0, theta: 0 };
    case 'triangular':
      if (n % 2 === 0) return { C: 0, theta: 0 };
      return { C: 8 / (PI * PI * n * n), theta: n % 4 === 1 ? -MEDIO : MEDIO };
    case 'sierra':
      return { C: 2 / (PI * n), theta: n % 2 ? -MEDIO : MEDIO };
    case 'pulso': {
      const a = (4 / (PI * n)) * Math.sin(PI * n * ciclo);
      return Math.abs(a) < 1e-12 ? { C: 0, theta: 0 } : { C: Math.abs(a), theta: a > 0 ? 0 : PI };
    }
  }
}

/** La forma misma, sin aproximar, en u = t/T₀. */
export function valorForma(forma: Forma, u: number, ciclo = 0.5): number {
  const v = u - Math.floor(u);
  switch (forma) {
    case 'cuadrada':
      return v < 0.5 ? 1 : -1;
    case 'triangular':
      return v < 0.25 ? 4 * v : v < 0.75 ? 2 - 4 * v : 4 * v - 4;
    case 'sierra':
      return 2 * (v < 0.5 ? v : v - 1);
    case 'pulso': {
      const c = v < 0.5 ? v : v - 1;
      return Math.abs(c) < ciclo / 2 ? 1 : -1;
    }
  }
}

/** La potencia de la forma completa: (1/T₀) ∫ x² dt. */
export function potenciaForma(forma: Forma): number {
  return forma === 'triangular' || forma === 'sierra' ? 1 / 3 : 1;
}

/** Si la forma tiene saltos: ahí aparece la oreja de Gibbs. */
export const tieneSaltos = (forma: Forma) => forma !== 'triangular';

/** La suma parcial en u = t/T₀: C₀ + Σ Cₙ cos(2πnu + θₙ). */
export function sumaParcial(armonicos: readonly Armonico[], u: number): number {
  let x = armonicos[0]?.C ?? 0;
  for (let n = 1; n < armonicos.length; n++) {
    const a = armonicos[n];
    if (a.C) x += a.C * Math.cos(2 * PI * n * u + a.theta);
  }
  return x;
}

/** Parseval (Lathi, sec. 2.9.3): P = C₀² + Σ Cₙ²/2. */
export function potenciaParseval(armonicos: readonly Armonico[]): number {
  return armonicos.reduce((s, a, n) => s + (n === 0 ? a.C * a.C : (a.C * a.C) / 2), 0);
}

/** La potencia medida en el tiempo, promediando x² en un periodo. */
export function potenciaMedida(armonicos: readonly Armonico[], muestras = 4096): number {
  let s = 0;
  for (let k = 0; k < muestras; k++) s += sumaParcial(armonicos, k / muestras) ** 2;
  return s / muestras;
}

/**
 * Una vuelta de la suma parcial sin su valor medio, en `largo` muestras,
 * normalizada a pico 1: la tabla de onda con que la melodía toca este timbre.
 */
export function tablaDeOnda(armonicos: readonly Armonico[], largo = 2048): Float32Array {
  const t = new Float32Array(largo);
  let pico = 0;
  for (let k = 0; k < largo; k++) {
    t[k] = sumaParcial(armonicos, k / largo) - (armonicos[0]?.C ?? 0);
    pico = Math.max(pico, Math.abs(t[k]));
  }
  if (pico > 0) for (let k = 0; k < largo; k++) t[k] /= pico;
  return t;
}
