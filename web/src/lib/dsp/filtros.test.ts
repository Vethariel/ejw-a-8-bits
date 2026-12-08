import { describe, expect, it } from 'vitest';
import { fft } from './fft';
import { butterworth, campana, filtroPractico, impulsoIdeal, impulsoIdealDiscreto, respuesta, respuestaImpulso } from './filtros';

const FS = 48000;
const mod = (h: { re: number; im: number }) => Math.hypot(h.re, h.im);
const dB = (v: number) => 20 * Math.log10(v);

describe('filtros (modulos.md, verificación del módulo 4)', () => {
  it('RC de primer orden: |H| = 1/√(1 + (f/f_c)²), −3 dB en f_c', () => {
    const s = butterworth('pasa-bajas', 1, 1000, FS);
    expect(dB(mod(respuesta(s, 1000, FS)))).toBeCloseTo(-3.01, 1);
    for (const f of [100, 250, 2000]) expect(mod(respuesta(s, f, FS))).toBeCloseTo(1 / Math.sqrt(1 + (f / 1000) ** 2), 2);
  });

  it('Butterworth de cualquier orden: −3 dB en f_c, y más orden corta más', () => {
    for (const n of [2, 3, 4, 7]) {
      expect(dB(mod(respuesta(butterworth('pasa-bajas', n, 2000, FS), 2000, FS)))).toBeCloseTo(-3.01, 1);
      expect(dB(mod(respuesta(butterworth('pasa-altas', n, 2000, FS), 2000, FS)))).toBeCloseTo(-3.01, 1);
    }
    const a2 = mod(respuesta(butterworth('pasa-bajas', 2, 1000, FS), 4000, FS));
    const a6 = mod(respuesta(butterworth('pasa-bajas', 6, 1000, FS), 4000, FS));
    expect(a6).toBeLessThan(a2 / 100);
  });

  it('el pasa banda deja pasar el centro y corta los bordes', () => {
    const s = filtroPractico('pasa-banda', 4, 1000, FS, 2);
    expect(mod(respuesta(s, 1000, FS))).toBeGreaterThan(0.9);
    expect(mod(respuesta(s, 100, FS))).toBeLessThan(0.01);
    expect(mod(respuesta(s, 10000, FS))).toBeLessThan(0.01);
  });

  it('la campana del ecualizador sube o baja lo pedido en f₀', () => {
    expect(dB(mod(respuesta([campana(1000, 9, FS)], 1000, FS)))).toBeCloseTo(9, 6);
    expect(dB(mod(respuesta([campana(1000, -6, FS)], 1000, FS)))).toBeCloseTo(-6, 6);
  });

  it('la convolución en el tiempo coincide con el producto de las DFT', () => {
    const N = 256;
    const s = butterworth('pasa-bajas', 3, 3000, FS);
    const h = respuestaImpulso(s, N);
    const x = Float64Array.from({ length: N }, (_, n) => (n < 40 ? 1 : 0) + 0.3 * Math.sin(n / 3));
    // Convolución circular directa.
    const y = new Float64Array(N);
    for (let n = 0; n < N; n++) for (let m = 0; m < N; m++) y[n] += x[m] * h[(n - m + N) % N];
    const [xr, xi, hr, hi] = [Float64Array.from(x), new Float64Array(N), Float64Array.from(h), new Float64Array(N)];
    fft(xr, xi);
    fft(hr, hi);
    const [yr, yi] = [new Float64Array(N), new Float64Array(N)];
    for (let k = 0; k < N; k++) {
      yr[k] = xr[k] * hr[k] - xi[k] * hi[k];
      yi[k] = xr[k] * hi[k] + xi[k] * hr[k];
    }
    // Inversa: conjugar, transformar, conjugar y dividir por N.
    for (let k = 0; k < N; k++) yi[k] = -yi[k];
    fft(yr, yi);
    for (let n = 0; n < N; n++) expect(yr[n] / N).toBeCloseTo(y[n], 9);
  });

  it('el filtro práctico es causal; el ideal no: su h(t) es par y existe antes de t = 0', () => {
    const h = respuestaImpulso(butterworth('pasa-bajas', 4, 1000, FS), 100);
    expect(h[0]).toBeGreaterThanOrEqual(0);
    expect(impulsoIdeal('pasa-bajas', -0.0003, 1000, FS)).toBeCloseTo(impulsoIdeal('pasa-bajas', 0.0003, 1000, FS), 12);
    expect(Math.abs(impulsoIdeal('pasa-bajas', -0.0003, 1000, FS))).toBeGreaterThan(100);
  });

  it('el ideal recortado deja pasar la banda y corta lo de afuera', () => {
    const h = impulsoIdealDiscreto('pasa-bajas', 1000, FS, 0.1);
    const ganancia = (f: number) => {
      let re = 0;
      let im = 0;
      for (let k = 0; k < h.length; k++) {
        re += h[k] * Math.cos((2 * Math.PI * f * k) / FS);
        im -= h[k] * Math.sin((2 * Math.PI * f * k) / FS);
      }
      return Math.hypot(re, im);
    };
    expect(ganancia(300)).toBeCloseTo(1, 1);
    expect(ganancia(3000)).toBeLessThan(0.01);
    const pa = impulsoIdealDiscreto('pasa-altas', 1000, FS, 0.1);
    let re = 0;
    for (let k = 0; k < pa.length; k++) re += pa[k];
    expect(Math.abs(re)).toBeLessThan(0.01); // en 0 Hz, el pasa altas no deja nada
  });
});
