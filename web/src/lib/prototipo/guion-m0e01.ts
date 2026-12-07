/**
 * M0-E01, «La consola muda», como lista de instrucciones (docs/guion/m0/M0-E01.md).
 * Los diálogos se toman de src/lib/voz/lineas.ts por su identificador, para
 * que el texto y la voz sean siempre los mismos.
 */
import type { Mirada, Ojos, Pose } from './stereo';

/** Un cambio de los ojos en un punto de la línea (en: fracción de 0 a 1 de la voz). */
export interface Momento {
  en: number;
  ojos?: Ojos;
  mira?: Mirada;
  mejillas?: boolean;
}

/**
 * Los ojos de cada cuadro siguen lo que dice: con qué expresión empieza,
 * hacia dónde mira y qué cambia mientras habla.
 */
export interface Expresion {
  ojos?: Ojos;
  mira?: Mirada;
  momentos?: Momento[];
}

export type Paso =
  | ({ id: string; t: 'dialogo' } & Expresion)
  | { id: string; t: 'gesto'; pose?: Pose; ojos?: Ojos; mira?: Mirada; mejillas?: boolean }
  | { id: string; t: 'pedir'; que: 'tela' }
  | { id: string; t: 'accion'; que: 'quitar-tela' | 'abrir-tapa' }
  | { id: string; t: 'mostrar'; que: 'placa' | 'tablero' | 'foto' | 'nada' }
  | { id: string; t: 'anotar'; texto: string }
  | { id: string; t: 'pausa'; s: number }
  | { id: string; t: 'marca'; nombre: string };

export const GUION_M0E01: Paso[] = [
  { id: 'M0-E01-02', t: 'gesto', pose: 'saludo' },
  { id: 'M0-E01-03', t: 'dialogo', ojos: 'feliz', mira: 'frente', momentos: [{ en: 0.5, ojos: 'normal', mira: 'abajoIzq' }, { en: 0.85, ojos: 'tierno' }] },
  { id: 'M0-E01-04', t: 'dialogo', ojos: 'normal', mira: 'frente', momentos: [{ en: 0.65, ojos: 'brillantes', mira: 'arriba' }] },
  { id: 'M0-E01-05', t: 'marca', nombre: 'Bienvenida' },

  { id: 'M0-E01-06', t: 'gesto', pose: 'senala', ojos: 'brillantes', mira: 'der' },
  { id: 'M0-E01-07', t: 'dialogo', ojos: 'estrellas', mira: 'der', momentos: [{ en: 0.75, ojos: 'feliz', mira: 'frente' }] },
  { id: 'M0-E01-08', t: 'pedir', que: 'tela' },
  { id: 'M0-E01-09', t: 'accion', que: 'quitar-tela' },
  { id: 'M0-E01-09b', t: 'gesto', pose: 'quieto', ojos: 'normal' },
  { id: 'M0-E01-10', t: 'dialogo', ojos: 'brillantes', mira: 'abajoDer' },
  { id: 'M0-E01-11', t: 'accion', que: 'abrir-tapa' },
  { id: 'M0-E01-12', t: 'mostrar', que: 'placa' },
  { id: 'M0-E01-13', t: 'anotar', texto: 'chip de sonido' },
  { id: 'M0-E01-14', t: 'dialogo', ojos: 'duda', mira: 'frente', momentos: [{ en: 0.25, ojos: 'normal', mira: 'der' }] },
  { id: 'M0-E01-15', t: 'pausa', s: 1 },
  { id: 'M0-E01-16', t: 'dialogo', ojos: 'normal', mira: 'der', momentos: [{ en: 0.55, ojos: 'triste', mira: 'abajoDer' }] },
  { id: 'M0-E01-17', t: 'gesto', pose: 'senala', mira: 'abajoDer' },
  { id: 'M0-E01-18', t: 'dialogo', ojos: 'feliz', mira: 'frente', momentos: [{ en: 0.6, ojos: 'brillantes', mira: 'der' }] },
  { id: 'M0-E01-19', t: 'marca', nombre: 'La consola' },

  { id: 'M0-E01-20', t: 'mostrar', que: 'tablero' },
  { id: 'M0-E01-20b', t: 'gesto', pose: 'quieto' },
  { id: 'M0-E01-21', t: 'dialogo', ojos: 'normal', mira: 'arribaDer', momentos: [{ en: 0.55, mira: 'frente' }] },
  { id: 'M0-E01-22', t: 'dialogo', ojos: 'entornados', mira: 'frente', momentos: [{ en: 0.7, mira: 'der' }] },
  { id: 'M0-E01-23', t: 'gesto', pose: 'rascar', ojos: 'duda', mira: 'arribaDer' },
  { id: 'M0-E01-24', t: 'dialogo', ojos: 'normal', mira: 'der', momentos: [{ en: 0.45, ojos: 'tierno', mira: 'frente' }] },
  { id: 'M0-E01-25', t: 'marca', nombre: 'La fábrica' },

  { id: 'M0-E01-26', t: 'mostrar', que: 'nada' },
  { id: 'M0-E01-26b', t: 'pausa', s: 1 },
  { id: 'M0-E01-27', t: 'gesto', pose: 'quieto', ojos: 'normal', mira: 'der' },
  { id: 'M0-E01-28', t: 'dialogo', ojos: 'entornados', mira: 'frente', momentos: [{ en: 0.3, ojos: 'tierno', mira: 'der' }] },
  { id: 'M0-E01-29', t: 'dialogo', ojos: 'normal', mira: 'frente' },
  { id: 'M0-E01-30', t: 'dialogo', ojos: 'normal', mira: 'frente', momentos: [{ en: 0.5, ojos: 'entornados' }] },
  { id: 'M0-E01-31', t: 'dialogo', ojos: 'brillantes', mira: 'frente', momentos: [{ en: 0.35, mira: 'izq' }, { en: 0.6, mira: 'der' }, { en: 0.82, ojos: 'estrellas', mira: 'frente' }] },
  { id: 'M0-E01-32', t: 'gesto', pose: 'brazos', ojos: 'brillantes' },
  { id: 'M0-E01-33', t: 'dialogo', ojos: 'estrellas', mira: 'frente', momentos: [{ en: 0.45, ojos: 'tierno', mira: 'arriba' }] },
  { id: 'M0-E01-34', t: 'pausa', s: 2 },
  { id: 'M0-E01-35', t: 'gesto', pose: 'pecho', ojos: 'normal', mira: 'abajo' },
  { id: 'M0-E01-36', t: 'dialogo', ojos: 'normal', mira: 'abajo', momentos: [{ en: 0.6, ojos: 'risa', mira: 'frente' }] },
  { id: 'M0-E01-37', t: 'gesto', pose: 'quieto', ojos: 'risa' },
  { id: 'M0-E01-38', t: 'dialogo', ojos: 'entornados', mira: 'abajo', momentos: [{ en: 0.6, ojos: 'triste' }] },
  { id: 'M0-E01-39', t: 'dialogo', ojos: 'brillantes', mira: 'arriba', momentos: [{ en: 0.55, mira: 'izq' }, { en: 0.75, mira: 'der' }, { en: 0.92, ojos: 'tierno', mira: 'frente' }] },
  { id: 'M0-E01-40', t: 'pausa', s: 2 },
  { id: 'M0-E01-41', t: 'gesto', ojos: 'brillantes', mira: 'der' },
  { id: 'M0-E01-41b', t: 'gesto', ojos: 'feliz', mira: 'abajo', mejillas: true },
  { id: 'M0-E01-42', t: 'dialogo', ojos: 'feliz', mira: 'abajoDer', momentos: [{ en: 0.6, mira: 'frente' }] },
  { id: 'M0-E01-43', t: 'dialogo', ojos: 'guino', mira: 'frente', momentos: [{ en: 0.5, ojos: 'entornados', mira: 'arribaDer' }] },
  { id: 'M0-E01-44', t: 'marca', nombre: 'El nombre' },

  { id: 'M0-E01-45', t: 'mostrar', que: 'foto' },
  { id: 'M0-E01-46', t: 'gesto', pose: 'quieto', ojos: 'normal', mira: 'arribaDer', mejillas: false },
  { id: 'M0-E01-47', t: 'dialogo', ojos: 'normal', mira: 'arribaDer', momentos: [{ en: 0.75, ojos: 'triste' }] },
  { id: 'M0-E01-48', t: 'gesto', ojos: 'apagados', mira: 'arribaDer' },
  { id: 'M0-E01-49', t: 'pausa', s: 3 },
  { id: 'M0-E01-50', t: 'gesto', ojos: 'normal', mira: 'frente' },
  { id: 'M0-E01-50b', t: 'mostrar', que: 'nada' },
  { id: 'M0-E01-51', t: 'dialogo', ojos: 'sorpresa', mira: 'frente', momentos: [{ en: 0.3, ojos: 'duda', mira: 'arriba' }, { en: 0.6, ojos: 'feliz', mira: 'frente' }] },
  { id: 'M0-E01-52', t: 'marca', nombre: 'La foto' },

  { id: 'M0-E01-53', t: 'dialogo', ojos: 'brillantes', mira: 'frente', momentos: [{ en: 0.7, ojos: 'tierno', mira: 'arriba' }] },
  { id: 'M0-E01-54', t: 'dialogo', ojos: 'estrellas', mira: 'frente', momentos: [{ en: 0.62, ojos: 'sorpresa' }] },
  { id: 'M0-E01-55', t: 'pausa', s: 2 },
  { id: 'M0-E01-56', t: 'gesto', pose: 'dedo', ojos: 'entornados' },
  { id: 'M0-E01-57', t: 'dialogo', ojos: 'normal', mira: 'frente', momentos: [{ en: 0.45, ojos: 'feliz' }] },
  { id: 'M0-E01-58', t: 'dialogo', ojos: 'normal', mira: 'frente', momentos: [{ en: 0.4, mira: 'izq' }] },
  { id: 'M0-E01-59', t: 'gesto', pose: 'senalaIzq', ojos: 'feliz', mira: 'izq' },
  { id: 'M0-E01-60', t: 'marca', nombre: 'La pregunta' },
];
