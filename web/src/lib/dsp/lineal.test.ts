import { describe, expect, it } from 'vitest';
import { codificar, depEstimada, depTeorica, formaDeOnda, rachasSinTransicion, violaciones, type Codigo } from './lineal';

const azar = (n: number) => {
  let s = 12345;
  return Uint8Array.from({ length: n }, () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) >> 16) & 1);
};
const MPB = 16;
const N = 1024;
const enU = (S: Float64Array, u: number) => S[Math.round((u * N) / MPB)];

describe('códigos de línea (modulos.md, verificación del módulo 8)', () => {
  it('las formas de onda de cada código', () => {
    const b = [1, 0, 1, 1];
    expect(Array.from(codificar(b, 'polar', false))).toEqual([1, 1, -1, -1, 1, 1, 1, 1]);
    expect(Array.from(codificar(b, 'on-off', true))).toEqual([1, 0, 0, 0, 1, 0, 1, 0]);
    expect(Array.from(codificar(b, 'bipolar', false))).toEqual([1, 1, 0, 0, -1, -1, 1, 1]);
    expect(Array.from(codificar(b, 'manchester', false))).toEqual([1, -1, -1, 1, 1, -1, 1, -1]);
  });

  it('la DEP estimada coincide con la teórica de Lathi', () => {
    const bits = azar(40000);
    for (const [codigo, rz] of [['polar', false], ['polar', true], ['bipolar', false], ['bipolar', true], ['manchester', false]] as [Codigo, boolean][]) {
      const S = depEstimada(formaDeOnda(codificar(bits, codigo, rz), MPB), MPB, N);
      for (const u of [0.25, 0.5, 0.75, 1.25, 1.5]) {
        const t = depTeorica(codigo, rz, u);
        if (t > 0.05) expect(Math.abs(enU(S, u) - t) / t).toBeLessThan(0.15);
      }
    }
  });

  it('Manchester y bipolar tienen un nulo en DC; la polar NRZ, un nulo en 1/T_b', () => {
    const bits = azar(40000);
    const S = (c: Codigo) => depEstimada(formaDeOnda(codificar(bits, c, false), MPB), MPB, N);
    expect(enU(S('manchester'), 0)).toBeLessThan(0.02);
    expect(enU(S('bipolar'), 0)).toBeLessThan(0.02);
    expect(enU(S('polar'), 0)).toBeGreaterThan(0.8);
    expect(enU(S('polar'), 1)).toBeLessThan(0.02);
  });

  it('el bipolar delata un error: aparece una violación', () => {
    const m = codificar([1, 0, 1, 1, 0, 1], 'bipolar', false);
    expect(violaciones(m)).toEqual([]);
    m[4] = m[0]; // el segundo uno sale con el mismo signo que el primero
    m[5] = m[0];
    expect(violaciones(m).length).toBeGreaterThan(0);
  });

  it('las rachas de ceros dejan sin transiciones al on-off y al bipolar, no a Manchester', () => {
    const bits = [1, 0, 0, 0, 0, 0, 0, 1];
    expect(rachasSinTransicion(codificar(bits, 'on-off', false)).length).toBe(1);
    expect(rachasSinTransicion(codificar(bits, 'bipolar', false)).length).toBe(1);
    expect(rachasSinTransicion(codificar(bits, 'manchester', false)).length).toBe(0);
  });
});
