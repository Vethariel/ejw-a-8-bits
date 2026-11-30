import { describe, expect, it } from 'vitest';
import { audibilidadDeFrecuencia } from './audibilidad';

describe('audibilidad', () => {
  const fs = 48_000;
  it('una nota de piano es audible', () => {
    expect(audibilidadDeFrecuencia(440, fs).audible).toBe(true);
  });
  it('detecta infrasonido, ultrasonido y frecuencias por encima de Nyquist', () => {
    expect(audibilidadDeFrecuencia(8, fs)).toMatchObject({ audible: false, motivo: 'infrasonido' });
    expect(audibilidadDeFrecuencia(21_000, fs)).toMatchObject({ audible: false, motivo: 'ultrasonido' });
    expect(audibilidadDeFrecuencia(30_000, fs)).toMatchObject({ audible: false, motivo: 'nyquist' });
  });
  it('Nyquist depende de fs: 15 kHz se pliega si fs = 22,05 kHz', () => {
    expect(audibilidadDeFrecuencia(15_000, 22_050)).toMatchObject({ motivo: 'nyquist' });
  });
});
