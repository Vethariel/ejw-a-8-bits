import { getContext, setContext } from 'svelte';

/**
 * Estructura y estado de navegación de una lección.
 *
 * Los pasos, pantallas y retos se registran al inicializarse, en orden de
 * aparición. Ese registro es un objeto plano (no reactivo) porque la
 * estructura no cambia después de montar; lo único reactivo es la pantalla
 * actual.
 */
export interface InfoPaso {
  titulo: string;
  pantallas: number;
  retos: string[];
}

export interface Ubicacion {
  paso: number;
  pantalla: number;
}

export class Recorrido {
  readonly pasos: InfoPaso[] = [];
  indice = $state(0);

  registrarPaso(titulo: string): number {
    this.pasos.push({ titulo, pantallas: 0, retos: [] });
    return this.pasos.length - 1;
  }

  registrarPantalla(paso: number): number {
    return this.pasos[paso].pantallas++;
  }

  registrarReto(paso: number, id: string): void {
    this.pasos[paso].retos.push(id);
  }

  /** Todas las pantallas de todos los pasos, en orden. */
  get lista(): Ubicacion[] {
    return this.pasos.flatMap((p, paso) => Array.from({ length: p.pantallas }, (_, pantalla) => ({ paso, pantalla })));
  }

  get actual(): Ubicacion {
    return this.lista[this.indice] ?? { paso: 0, pantalla: 0 };
  }

  get total(): number {
    return this.lista.length;
  }

  ir(i: number): void {
    this.indice = Math.max(0, Math.min(this.total - 1, i));
  }

  /** Índice de una pantalla (base 0); si no existe, la primera del paso. */
  indiceDe(paso: number, pantalla = 0): number {
    const lista = this.lista;
    const exacto = lista.findIndex((u) => u.paso === paso && u.pantalla === pantalla);
    if (exacto >= 0) return exacto;
    return Math.max(0, lista.findIndex((u) => u.paso === paso));
  }
}

const CLAVE_RECORRIDO = Symbol('recorrido');
const CLAVE_PASO = Symbol('paso');

export function crearRecorrido(): Recorrido {
  return setContext(CLAVE_RECORRIDO, new Recorrido());
}

export function obtenerRecorrido(): Recorrido | undefined {
  return getContext<Recorrido | undefined>(CLAVE_RECORRIDO);
}

export function fijarPaso(indice: number): void {
  setContext(CLAVE_PASO, indice);
}

export function obtenerPaso(): number | undefined {
  return getContext<number | undefined>(CLAVE_PASO);
}
