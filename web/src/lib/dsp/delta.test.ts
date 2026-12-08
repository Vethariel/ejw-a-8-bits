import { describe, expect, it } from 'vitest';
import { modularDelta, reconstruirDelta, snr } from './delta';

const FM = 48000;
const tono = (f: number, A: number, segundos = 0.2) => Float32Array.from({ length: FM * segundos }, (_, k) => A * Math.cos((2 * Math.PI * f * k) / FM));
/** El error máximo entre la escalera y la señal, ya pasado el arranque. */
function errorMaximo(f: number, A: number, fs: number, E: number): number {
  const d = modularDelta(tono(f, A), FM, fs, E);
  let m = 0;
  for (let n = Math.floor(fs * 0.02); n < d.bits.length; n++) m = Math.max(m, Math.abs(d.x[n] - d.escalera[n]));
  return m;
}

describe('modulación delta (modulos.md, verificación del módulo 7)', () => {
  it('cada bit sube o baja la escalera un escalón E', () => {
    const d = modularDelta(tono(200, 0.5), FM, 16000, 0.05);
    for (let n = 1; n < d.bits.length; n++) expect(Math.abs(d.escalera[n] - d.escalera[n - 1])).toBeCloseTo(0.05, 6);
  });

  it('para un tono, la sobrecarga aparece exactamente cuando ωA supera E·f_s', () => {
    const [f, A, fs] = [500, 0.5, 32000];
    const limite = (2 * Math.PI * f * A) / fs; // el E con el que ωA = E·f_s
    // Sin sobrecarga, la escalera nunca se aleja más de un escalón; con sobrecarga, sí.
    for (const r of [1.05, 1.15, 2]) expect(errorMaximo(f, A, fs, limite * r) / (limite * r)).toBeLessThan(1.0001);
    for (const r of [0.95, 0.85, 0.7]) expect(errorMaximo(f, A, fs, limite * r) / (limite * r)).toBeGreaterThan(1.05);
  });

  it('subir f_s ayuda tanto como subir E', () => {
    const [f, A] = [500, 0.5];
    const E = 0.02;
    const limiteFs = (2 * Math.PI * f * A) / E;
    expect(errorMaximo(f, A, limiteFs * 1.1, E) / E).toBeLessThan(1.0001);
    expect(errorMaximo(f, A, limiteFs * 0.9, E) / E).toBeGreaterThan(1.05);
  });

  it('a f_s alta, un bit por muestra reconstruye bien un tono (sin sobrecarga)', () => {
    const x = tono(440, 0.5, 0.5);
    const fs = 128000;
    const E = (2 * Math.PI * 440 * 0.5) / fs * 1.3;
    const d = modularDelta(x, FM, fs, E);
    const y = reconstruirDelta(d.escalera, fs, FM, x.length, 4000);
    expect(snr(x, y, 4800)).toBeGreaterThan(20);
  });
});
