import { describe, expect, it } from 'vitest';
import { frecuenciaDeNota, nombreDeNota } from './notas';

describe('notas', () => {
  it('La4 (MIDI 69) es 440 Hz', () => {
    expect(frecuenciaDeNota(69)).toBe(440);
  });

  it('subir una octava duplica la frecuencia', () => {
    for (const m of [48, 60, 69, 72]) {
      expect(frecuenciaDeNota(m + 12)).toBeCloseTo(2 * frecuenciaDeNota(m), 10);
    }
  });

  it('Do4 (MIDI 60) es 261,63 Hz', () => {
    expect(frecuenciaDeNota(60)).toBeCloseTo(261.6256, 3);
  });

  it('nombra las notas en notación latina', () => {
    expect(nombreDeNota(60)).toBe('Do4');
    expect(nombreDeNota(69)).toBe('La4');
    expect(nombreDeNota(70)).toBe('La♯4');
    expect(nombreDeNota(48)).toBe('Do3');
  });
});
