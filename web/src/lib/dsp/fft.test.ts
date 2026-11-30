import { describe, expect, it } from 'vitest';
import { dftDirecta, fft } from './fft';

function aleatorio(n: number, semilla = 1): Float64Array {
  const x = new Float64Array(n);
  let s = semilla;
  for (let i = 0; i < n; i++) {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    x[i] = s / 2 ** 30 - 1;
  }
  return x;
}

describe('fft', () => {
  it('coincide con la DFT directa', () => {
    const x = aleatorio(64);
    const re = Float64Array.from(x);
    const im = new Float64Array(64);
    fft(re, im);
    const ref = dftDirecta(x);
    for (let k = 0; k < 64; k++) {
      expect(re[k]).toBeCloseTo(ref.re[k], 9);
      expect(im[k]).toBeCloseTo(ref.im[k], 9);
    }
  });

  it('un impulso tiene espectro plano', () => {
    const re = new Float64Array(16);
    const im = new Float64Array(16);
    re[0] = 1;
    fft(re, im);
    for (let k = 0; k < 16; k++) {
      expect(re[k]).toBeCloseTo(1, 12);
      expect(im[k]).toBeCloseTo(0, 12);
    }
  });

  it('A cos(2πk₀n/N) da dos picos de altura AN/2 en k₀ y N − k₀', () => {
    const n = 256;
    const k0 = 10;
    const a = 0.8;
    const re = Float64Array.from({ length: n }, (_, m) => a * Math.cos((2 * Math.PI * k0 * m) / n));
    const im = new Float64Array(n);
    fft(re, im);
    for (let k = 0; k < n; k++) {
      const mag = Math.hypot(re[k], im[k]);
      const esperado = k === k0 || k === n - k0 ? (a * n) / 2 : 0;
      expect(mag).toBeCloseTo(esperado, 8);
    }
  });

  it('cumple el teorema de Parseval', () => {
    const x = aleatorio(128, 7);
    const re = Float64Array.from(x);
    const im = new Float64Array(128);
    fft(re, im);
    const energiaTiempo = x.reduce((s, v) => s + v * v, 0);
    const energiaFrecuencia = re.reduce((s, v, k) => s + v * v + im[k] * im[k], 0) / 128;
    expect(energiaFrecuencia).toBeCloseTo(energiaTiempo, 8);
  });

  it('rechaza longitudes que no son potencia de 2', () => {
    expect(() => fft(new Float64Array(12), new Float64Array(12))).toThrow();
  });
});
