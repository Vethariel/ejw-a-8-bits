import { persistentAtom } from '@nanostores/persistent';
import { leerJSON } from './progreso';

/** Una pantalla de una lección: paso y página, ambos desde 1. */
export interface Pantalla {
  paso: number;
  pagina: number;
}

/** Última pantalla vista de cada módulo, para retomar donde se quedó. */
export const pasosVistos = persistentAtom<Record<string, Pantalla>>('ejw:pantallas', {}, {
  encode: JSON.stringify,
  decode: leerJSON<Record<string, Pantalla>>({}),
});

export interface Posicion extends Pantalla {
  modulo: string;
  numero: number;
  titulo: string;
  tituloPaso: string;
}

/** La última posición en todo el aplicativo, para el botón «Continuar». */
export const ultimaPosicion = persistentAtom<Posicion | null>('ejw:ultima', null, {
  encode: JSON.stringify,
  decode: leerJSON<Posicion | null>(null),
});

export function guardarPosicion(p: Posicion): void {
  pasosVistos.set({ ...pasosVistos.get(), [p.modulo]: { paso: p.paso, pagina: p.pagina } });
  ultimaPosicion.set(p);
}

/** Fragmento de URL de una pantalla: #paso-2 o #paso-2-3. */
export function fragmento({ paso, pagina }: Pantalla): string {
  return `#paso-${paso}${pagina > 1 ? `-${pagina}` : ''}`;
}
