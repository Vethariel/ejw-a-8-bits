import { describe, expect, it } from 'vitest';
import { magnitud } from './complejo';
import { espectroBilateral, fasorGiratorio, OsciladorFasores, valor, type Fasor } from './fasores';

const la: Fasor = { frecuencia: 440, amplitud: 1, fase: 0 };

describe('fasores', () => {
  it('la parte real del fasor giratorio es la sinusoide', () => {
    const f: Fasor = { frecuencia: 440, amplitud: 0.7, fase: 0.3 };
    for (const t of [0, 1e-4, 3.3e-3, 0.5]) {
      expect(fasorGiratorio(f, t).re).toBeCloseTo(valor([f], t), 12);
    }
  });

  it('cos ωt = ½(e^{jωt} + e^{−jωt}): el espectro tiene dos líneas de altura A/2', () => {
    const lineas = espectroBilateral([{ frecuencia: 440, amplitud: 0.8, fase: 0 }]);
    expect(lineas.map((l) => l.frecuencia)).toEqual([-440, 440]);
    for (const l of lineas) expect(magnitud(l.coeficiente)).toBeCloseTo(0.4, 12);
  });

  it('las líneas en ±f son conjugadas', () => {
    const [neg, pos] = espectroBilateral([{ frecuencia: 440, amplitud: 1, fase: 1.1 }]);
    expect(neg.coeficiente.re).toBeCloseTo(pos.coeficiente.re, 12);
    expect(neg.coeficiente.im).toBeCloseTo(-pos.coeficiente.im, 12);
  });

  it('dos notas iguales en contrafase se cancelan, en el tiempo y en el espectro', () => {
    const contrafase: Fasor[] = [la, { ...la, fase: Math.PI }];
    for (const t of [0, 1e-3, 0.0123]) expect(valor(contrafase, t)).toBeCloseTo(0, 12);
    expect(espectroBilateral(contrafase)).toEqual([]);
  });
});

describe('OsciladorFasores', () => {
  const fs = 48_000;

  it('sin suavizado, cada muestra es exactamente x(n/fs)', () => {
    const acorde: Fasor[] = [
      { frecuencia: 261.63, amplitud: 0.5, fase: 0 },
      { frecuencia: 329.63, amplitud: 0.4, fase: 1 },
      { frecuencia: 392.0, amplitud: 0.3, fase: 2 },
    ];
    const osc = new OsciladorFasores(fs, 0);
    osc.configurar(acorde, 1);
    const salida = new Float32Array(4096);
    osc.procesar(salida);
    for (let n = 0; n < salida.length; n += 97) {
      // Float32 tiene unos 7 dígitos significativos.
      expect(salida[n]).toBeCloseTo(valor(acorde, n / fs), 5);
    }
  });

  it('la fase sigue siendo continua al cambiar la frecuencia', () => {
    const osc = new OsciladorFasores(fs, 0);
    osc.configurar([la], 1);
    const a = new Float32Array(1000);
    osc.procesar(a);
    osc.configurar([{ ...la, frecuencia: 880 }], 1);
    const b = new Float32Array(1);
    osc.procesar(b);
    // El salto entre muestras consecutivas no supera la pendiente máxima 2πf/fs.
    expect(Math.abs(b[0] - a[a.length - 1])).toBeLessThan((2 * Math.PI * 880) / fs + 1e-6);
  });

  it('con suavizado arranca en silencio y llega a la amplitud objetivo', () => {
    const osc = new OsciladorFasores(fs, 0.005);
    osc.configurar([{ frecuencia: 0.001, amplitud: 1, fase: 0 }], 1);
    const salida = new Float32Array(fs / 10);
    osc.procesar(salida);
    expect(Math.abs(salida[0])).toBeLessThan(0.01);
    expect(salida[salida.length - 1]).toBeCloseTo(1, 3);
  });
});
