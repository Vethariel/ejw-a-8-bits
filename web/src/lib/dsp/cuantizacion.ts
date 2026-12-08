/**
 * El cuantizador del módulo 6 (Lathi, sec. 5.2.2 y 5.2.3): L = 2ⁿ niveles
 * parejos de altura Δv = 2m_p/L entre −m_p y m_p (uniforme), o los mismos
 * niveles después de comprimir con la ley μ (no uniforme: escalones finos
 * cerca de cero y gruesos cerca de los picos).
 */

export type TipoCuantizador = 'uniforme' | 'ley-mu';
export const MU = 255;

/** Cuantización uniforme de media huella (sin nivel en cero): el centro del escalón donde cae v. */
export function cuantizarUniforme(v: number, n: number, mp = 1): number {
  const L = 2 ** n;
  const delta = (2 * mp) / L;
  const k = Math.min(L - 1, Math.max(0, Math.floor((v + mp) / delta)));
  return -mp + (k + 0.5) * delta;
}

const comprimir = (v: number, mp: number) => (Math.sign(v) * mp * Math.log1p((MU * Math.abs(v)) / mp)) / Math.log1p(MU);
const expandir = (c: number, mp: number) => (Math.sign(c) * mp * Math.expm1((Math.abs(c) / mp) * Math.log1p(MU))) / MU;

export function cuantizar(v: number, n: number, tipo: TipoCuantizador, mp = 1): number {
  if (tipo === 'uniforme') return cuantizarUniforme(v, n, mp);
  return expandir(cuantizarUniforme(comprimir(v, mp), n, mp), mp);
}

export function cuantizarSenal(x: ArrayLike<number>, n: number, tipo: TipoCuantizador, mp = 1): Float32Array {
  const y = new Float32Array(x.length);
  for (let k = 0; k < x.length; k++) y[k] = cuantizar(x[k], n, tipo, mp);
  return y;
}

/** SQNR medida: potencia de la señal sobre potencia del error, en dB. */
export function sqnr(x: ArrayLike<number>, y: ArrayLike<number>): number {
  let s = 0;
  let e = 0;
  for (let k = 0; k < x.length; k++) {
    s += x[k] * x[k];
    e += (x[k] - y[k]) ** 2;
  }
  return 10 * Math.log10(s / Math.max(1e-30, e));
}

/** La regla para una sinusoide a escala completa (Hsu, prob. 5.16): 6,02n + 1,76 dB. */
export const sqnrTeorica = (n: number) => 6.02 * n + 1.76;
