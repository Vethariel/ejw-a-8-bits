import { atom } from 'nanostores';
import { persistentAtom } from '@nanostores/persistent';

/** Lo que está sonando ahora, para mostrarlo y detenerlo desde la barra de transporte. */
export interface Reproduccion {
  etiqueta: string;
  detener: () => void;
}

export const sonando = atom<Reproduccion | null>(null);

/** Volumen general (0 a 1). Se guarda entre visitas. */
export const volumen = persistentAtom<number>('ejw:volumen', 0.5, {
  encode: String,
  decode: (s) => {
    const x = Number(s);
    return Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0.5;
  },
});

export const silenciado = persistentAtom<boolean>('ejw:silenciado', false, {
  encode: String,
  decode: (s) => s === 'true',
});
