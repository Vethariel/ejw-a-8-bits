import { describe, expect, it } from 'vitest';
import { alias, bucleTono, muestrearBucle } from './muestreo';
import { binsDft, hann } from './transformada';

const FM = 48000;
/** La frecuencia del bin más alto de un trozo de la señal. */
function pico(x: Float32Array): { f: number; A: number } {
  const N = 8192;
  const b = binsDft(x.subarray(4000, 4000 + N), hann(N));
  let k = 1;
  for (let i = 1; i < b.length; i++) if (b[i] > b[k]) k = i;
  return { f: (k * FM) / N, A: b[k] };
}

describe('muestreo (modulos.md, verificación del módulo 5)', () => {
  it('el alias se pliega sobre f_s/2', () => {
    expect(alias(5000, 8000)).toBe(3000);
    expect(alias(3000, 8000)).toBe(3000);
    expect(alias(9000, 8000)).toBe(1000);
    expect(alias(12000, 8000)).toBe(4000);
  });

  it('un tono de 5 kHz muestreado a 8 kHz aparece en 3 kHz', () => {
    const y = muestrearBucle(bucleTono(5000, FM, 1, 'tono'), FM, 8000, { antialias: false, reconstruccion: 'filtro' });
    expect(pico(y).f).toBeCloseTo(3000, -1);
  });

  it('un tono por debajo de f_s/2 se reconstruye sin cambio', () => {
    const y = muestrearBucle(bucleTono(1000, FM, 1, 'tono'), FM, 8000, { antialias: false, reconstruccion: 'filtro' });
    const p = pico(y);
    expect(p.f).toBeCloseTo(1000, -1);
    expect(p.A).toBeGreaterThan(0.2);
  });

  it('con el antialiasing, el alias de 3 kHz casi desaparece', () => {
    const en3k = (antialias: boolean) => {
      const y = muestrearBucle(bucleTono(5000, FM, 1, 'tono'), FM, 8000, { antialias, reconstruccion: 'filtro' });
      const N = 8192;
      return binsDft(y.subarray(4000, 4000 + N), hann(N))[Math.round((3000 * N) / FM)];
    };
    expect(en3k(true)).toBeLessThan(en3k(false) / 30);
  });
});
