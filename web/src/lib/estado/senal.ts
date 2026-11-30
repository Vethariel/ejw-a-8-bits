import { persistentAtom } from '@nanostores/persistent';
import { leerJSON } from './progreso';

/** Una nota de la señal del estudiante: nota MIDI, amplitud y fase en grados. */
export interface NotaFasor {
  nota: number;
  amplitud: number;
  faseGrados: number;
}

/**
 * La señal propia del estudiante. Se guarda en un módulo y lo acompaña en
 * los siguientes, como la pieza que recorre la cadena de comunicación.
 */
export const miSenal = persistentAtom<NotaFasor[] | null>('ejw:mi-senal', null, {
  encode: JSON.stringify,
  decode: leerJSON<NotaFasor[] | null>(null),
});
