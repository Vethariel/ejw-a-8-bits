import { describe, expect, it } from 'vitest';
import { fft } from './fft';
import { binsDft, coeficientePulso, hann, muestrasTonos, sinc, transformadaPulso, valorTrenPulsos } from './transformada';

describe('transformada y DFT (modulos.md, verificación del módulo 3)', () => {
  it('la transformada del pulso es una sinc: vale τ en 0 y tiene ceros en k/τ', () => {
    const tau = 0.002;
    expect(transformadaPulso(0, tau, 0).re).toBeCloseTo(tau, 12);
    for (const k of [1, 2, 5]) expect(Math.hypot(transformadaPulso(k / tau, tau, 0).re, transformadaPulso(k / tau, tau, 0).im)).toBeLessThan(1e-15);
    expect(sinc(0.5)).toBeCloseTo(2 / Math.PI, 12);
  });

  it('desplazar el pulso no cambia el módulo, solo la fase', () => {
    for (const f of [100, 333, 900]) {
      const a = transformadaPulso(f, 0.002, 0);
      const b = transformadaPulso(f, 0.002, 0.0013);
      expect(Math.hypot(b.re, b.im)).toBeCloseTo(Math.hypot(a.re, a.im), 12);
    }
  });

  it('los Dₙ del tren de pulsos coinciden con la integral de un periodo', () => {
    const [tau, t0, T0] = [0.001, 0.0007, 0.004];
    for (const n of [0, 1, 3]) {
      let re = 0;
      let im = 0;
      const M = 40000;
      for (let k = 0; k < M; k++) {
        const t = -T0 / 2 + ((k + 0.5) / M) * T0;
        const x = valorTrenPulsos(t, tau, t0, T0);
        re += (x * Math.cos((-2 * Math.PI * n * t) / T0)) / M;
        im += (x * Math.sin((-2 * Math.PI * n * t) / T0)) / M;
      }
      const D = coeficientePulso(n, tau, t0, T0);
      expect(D.re).toBeCloseTo(re, 3);
      expect(D.im).toBeCloseTo(im, 3);
    }
  });

  it('una sinusoide en el bin k da un pico exactamente en k; fuera de un bin, se fuga', () => {
    const fs = 8000;
    const N = 64;
    const enBin = binsDft(muestrasTonos([{ f: (10 * fs) / N, A: 0.5 }], fs, N));
    expect(enBin[10]).toBeCloseTo(0.5, 12);
    for (let k = 0; k <= N / 2; k++) if (k !== 10) expect(enBin[k]).toBeLessThan(1e-12);
    const fuera = binsDft(muestrasTonos([{ f: (10.5 * fs) / N, A: 0.5 }], fs, N));
    expect(fuera.filter((v) => v > 0.02).length).toBeGreaterThan(4);
    // Hann reduce la fuga lejos del tono.
    const conHann = binsDft(muestrasTonos([{ f: (10.5 * fs) / N, A: 0.5 }], fs, N), hann(N));
    expect(conHann[20]).toBeLessThan(fuera[20] / 10);
  });

  it('Parseval de la DFT: Σ|xₙ|² = (1/N) Σ|X_k|²', () => {
    const x = muestrasTonos([{ f: 437, A: 0.3 }, { f: 1250, A: 0.2 }], 8000, 128);
    const re = Float64Array.from(x);
    const im = new Float64Array(128);
    fft(re, im);
    const tiempo = x.reduce((s, v) => s + v * v, 0);
    const frecuencia = re.reduce((s, v, k) => s + v * v + im[k] * im[k], 0) / 128;
    expect(frecuencia).toBeCloseTo(tiempo, 9);
  });
});
