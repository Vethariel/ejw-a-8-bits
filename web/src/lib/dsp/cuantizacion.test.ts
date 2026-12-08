import { describe, expect, it } from 'vitest';
import { cuantizar, cuantizarSenal, cuantizarUniforme, sqnr, sqnrTeorica } from './cuantizacion';

/** Una sinusoide de frecuencia «rara» (no conmensurable), para que el error se reparta. */
const seno = (A: number, N = 200000) => Float64Array.from({ length: N }, (_, k) => A * Math.sin(2 * Math.PI * 0.0123457 * k + 0.3));

describe('cuantización (modulos.md, verificación del módulo 6)', () => {
  it('L = 2ⁿ niveles de altura Δv = 2m_p/L', () => {
    const niveles = new Set<number>();
    for (let v = -1; v <= 1; v += 0.001) niveles.add(cuantizarUniforme(v, 3));
    expect(niveles.size).toBe(8);
    const orden = [...niveles].sort((a, b) => a - b);
    for (let k = 1; k < orden.length; k++) expect(orden[k] - orden[k - 1]).toBeCloseTo(0.25, 12);
  });

  it('la SQNR de una sinusoide a escala completa es 6,02n + 1,76 dB, de 4 a 16 bits', () => {
    const x = seno(1 - 1e-9);
    // La regla supone un error repartido parejo; con pocos niveles eso se cumple a medias (a 4 bits se aparta 0,5 dB).
    for (const n of [4, 6, 8, 10, 12, 14, 16]) expect(Math.abs(sqnr(x, cuantizarSenal(x, n, 'uniforme')) - sqnrTeorica(n))).toBeLessThan(0.6);
  });

  it('cada bit menos baja la SQNR unos 6 dB', () => {
    const x = seno(1 - 1e-9);
    const s8 = sqnr(x, cuantizarSenal(x, 8, 'uniforme'));
    const s7 = sqnr(x, cuantizarSenal(x, 7, 'uniforme'));
    expect(s8 - s7).toBeCloseTo(6.02, 0);
  });

  it('una señal débil sufre más; la ley μ la protege', () => {
    const fuerte = seno(1 - 1e-9);
    const debil = seno(0.01);
    const u = (x: Float64Array) => sqnr(x, cuantizarSenal(x, 8, 'uniforme'));
    const mu = (x: Float64Array) => sqnr(x, cuantizarSenal(x, 8, 'ley-mu'));
    expect(u(fuerte) - u(debil)).toBeGreaterThan(35);
    expect(mu(debil)).toBeGreaterThan(u(debil) + 15);
    // Con la ley μ, la SQNR casi no depende del nivel.
    expect(Math.abs(mu(fuerte) - mu(debil))).toBeLessThan(12);
  });

  it('la ley μ deshace lo que comprime: sin cuantizar de verdad (16 bits), devuelve casi lo mismo', () => {
    for (const v of [-0.9, -0.01, 0.003, 0.5]) expect(cuantizar(v, 16, 'ley-mu')).toBeCloseTo(v, 3);
  });
});
