import { persistentAtom } from '@nanostores/persistent';

/** Respuesta guardada de un reto. No hay puntaje: solo se registra qué se respondió. */
export interface Respuesta {
  eleccion: number | string;
  correcta: boolean;
  fecha: string;
}

export type Respuestas = Record<string, Respuesta>;

function leerJSON<T>(defecto: T) {
  return (texto: string): T => {
    try {
      return JSON.parse(texto) as T;
    } catch {
      return defecto;
    }
  };
}

/** Todas las respuestas, por id de reto. Se guardan en localStorage. */
export const respuestas = persistentAtom<Respuestas>('ejw:respuestas', {}, {
  encode: JSON.stringify,
  decode: leerJSON<Respuestas>({}),
});

export function registrarRespuesta(id: string, eleccion: number | string, correcta: boolean): void {
  respuestas.set({
    ...respuestas.get(),
    [id]: { eleccion, correcta, fecha: new Date().toISOString() },
  });
}

/** Borra respuestas; la señal y la posición se borran desde quien las usa. */
export function reiniciarProgreso(): void {
  respuestas.set({});
}

export { leerJSON };
