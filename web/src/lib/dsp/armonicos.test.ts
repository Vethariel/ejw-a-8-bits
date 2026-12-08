import { describe, expect, it } from 'vitest';
import { armonico, potenciaForma, potenciaMedida, potenciaParseval, sumaParcial, valorForma, type Forma } from './armonicos';

const serie = (forma: Forma, N: number, ciclo = 0.5) => Array.from({ length: N + 1 }, (_, n) => armonico(forma, n, ciclo));

describe('armónicos (modulos.md, verificación del módulo 2)', () => {
  it('cuadrada: solo impares, con amplitud 4/(πn)', () => {
    expect(armonico('cuadrada', 1).C).toBeCloseTo(4 / Math.PI, 12);
    expect(armonico('cuadrada', 5).C).toBeCloseTo(4 / (5 * Math.PI), 12);
    expect(armonico('cuadrada', 2).C).toBe(0);
  });

  it('triangular: solo impares, 8/(π²n²) y signo alterno', () => {
    expect(armonico('triangular', 3).C).toBeCloseTo(8 / (9 * Math.PI ** 2), 12);
    expect(armonico('triangular', 4).C).toBe(0);
    expect(armonico('triangular', 1).theta).toBeCloseTo(-armonico('triangular', 3).theta, 12);
  });

  it('sierra: todos los armónicos, 2/(πn)', () => {
    for (const n of [1, 2, 7]) expect(armonico('sierra', n).C).toBeCloseTo(2 / (Math.PI * n), 12);
  });

  it('la suma parcial se acerca a la forma lejos de los saltos', () => {
    for (const forma of ['cuadrada', 'triangular', 'sierra', 'pulso'] as Forma[]) {
      const a = serie(forma, 4000, 0.3);
      for (const u of [0.1, 0.37, 0.62, 0.9]) expect(sumaParcial(a, u)).toBeCloseTo(valorForma(forma, u, 0.3), 1);
    }
  });

  it('Parseval coincide con la potencia medida en el tiempo, y tiende a la de la forma', () => {
    for (const forma of ['cuadrada', 'triangular', 'sierra'] as Forma[]) {
      const a = serie(forma, 15);
      expect(potenciaParseval(a)).toBeCloseTo(potenciaMedida(a), 6);
      expect(potenciaParseval(serie(forma, 3000))).toBeCloseTo(potenciaForma(forma), 3);
    }
  });

  it('Gibbs: el sobrepaso se queda en ≈ 9 % del salto al sumar más armónicos', () => {
    for (const N of [51, 201]) {
      const a = serie('cuadrada', N);
      let pico = 0;
      for (let k = 0; k < 20000; k++) pico = Math.max(pico, sumaParcial(a, (k / 20000) * 0.1));
      expect((pico - 1) / 2).toBeCloseTo(0.0895, 2);
    }
  });

  it('el pulso de 75 % tiene los mismos Cₙ que el de 25 %, y el de 25 % no tiene el 4.º armónico', () => {
    for (let n = 1; n < 12; n++) expect(armonico('pulso', n, 0.75).C).toBeCloseTo(armonico('pulso', n, 0.25).C, 12);
    expect(armonico('pulso', 4, 0.25).C).toBe(0);
    expect(armonico('pulso', 0, 0.25).C).toBeCloseTo(-0.5, 12);
  });
});
