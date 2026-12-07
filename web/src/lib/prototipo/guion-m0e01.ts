/**
 * M0-E01, «La consola muda», como lista de instrucciones (docs/guion/m0/M0-E01.md).
 * Los diálogos se toman de src/lib/voz/lineas.ts por su identificador, para
 * que el texto y la voz sean siempre los mismos.
 */
import type { Ojos, Pose } from './stereo';

export type Paso =
  | { id: string; t: 'dialogo' }
  | { id: string; t: 'gesto'; pose?: Pose; ojos?: Ojos; mejillas?: boolean }
  | { id: string; t: 'pedir'; que: 'tela' }
  | { id: string; t: 'accion'; que: 'quitar-tela' | 'abrir-tapa' }
  | { id: string; t: 'mostrar'; que: 'placa' | 'tablero' | 'foto' | 'nada' }
  | { id: string; t: 'anotar'; texto: string }
  | { id: string; t: 'pausa'; s: number }
  | { id: string; t: 'marca'; nombre: string };

export const GUION_M0E01: Paso[] = [
  { id: 'M0-E01-02', t: 'gesto', pose: 'saludo' },
  { id: 'M0-E01-03', t: 'dialogo' },
  { id: 'M0-E01-04', t: 'dialogo' },
  { id: 'M0-E01-05', t: 'marca', nombre: 'Bienvenida' },

  { id: 'M0-E01-06', t: 'gesto', pose: 'senala', ojos: 'brillantes' },
  { id: 'M0-E01-07', t: 'dialogo' },
  { id: 'M0-E01-08', t: 'pedir', que: 'tela' },
  { id: 'M0-E01-09', t: 'accion', que: 'quitar-tela' },
  { id: 'M0-E01-09b', t: 'gesto', pose: 'quieto', ojos: 'normal' },
  { id: 'M0-E01-10', t: 'dialogo' },
  { id: 'M0-E01-11', t: 'accion', que: 'abrir-tapa' },
  { id: 'M0-E01-12', t: 'mostrar', que: 'placa' },
  { id: 'M0-E01-13', t: 'anotar', texto: 'chip de sonido' },
  { id: 'M0-E01-14', t: 'dialogo' },
  { id: 'M0-E01-15', t: 'pausa', s: 1 },
  { id: 'M0-E01-16', t: 'dialogo' },
  { id: 'M0-E01-17', t: 'gesto', pose: 'senala' },
  { id: 'M0-E01-18', t: 'dialogo' },
  { id: 'M0-E01-19', t: 'marca', nombre: 'La consola' },

  { id: 'M0-E01-20', t: 'mostrar', que: 'tablero' },
  { id: 'M0-E01-20b', t: 'gesto', pose: 'quieto' },
  { id: 'M0-E01-21', t: 'dialogo' },
  { id: 'M0-E01-22', t: 'dialogo' },
  { id: 'M0-E01-23', t: 'gesto', pose: 'rascar' },
  { id: 'M0-E01-24', t: 'dialogo' },
  { id: 'M0-E01-25', t: 'marca', nombre: 'La fábrica' },

  { id: 'M0-E01-26', t: 'mostrar', que: 'nada' },
  { id: 'M0-E01-26b', t: 'pausa', s: 1 },
  { id: 'M0-E01-27', t: 'gesto', pose: 'quieto' },
  { id: 'M0-E01-28', t: 'dialogo' },
  { id: 'M0-E01-29', t: 'dialogo' },
  { id: 'M0-E01-30', t: 'dialogo' },
  { id: 'M0-E01-31', t: 'dialogo' },
  { id: 'M0-E01-32', t: 'gesto', pose: 'brazos', ojos: 'brillantes' },
  { id: 'M0-E01-33', t: 'dialogo' },
  { id: 'M0-E01-34', t: 'pausa', s: 2 },
  { id: 'M0-E01-35', t: 'gesto', pose: 'pecho', ojos: 'normal' },
  { id: 'M0-E01-36', t: 'dialogo' },
  { id: 'M0-E01-37', t: 'gesto', pose: 'quieto' },
  { id: 'M0-E01-38', t: 'dialogo' },
  { id: 'M0-E01-39', t: 'dialogo' },
  { id: 'M0-E01-40', t: 'pausa', s: 2 },
  { id: 'M0-E01-41', t: 'gesto', ojos: 'brillantes', mejillas: true },
  { id: 'M0-E01-42', t: 'dialogo' },
  { id: 'M0-E01-43', t: 'dialogo' },
  { id: 'M0-E01-44', t: 'marca', nombre: 'El nombre' },

  { id: 'M0-E01-45', t: 'mostrar', que: 'foto' },
  { id: 'M0-E01-46', t: 'gesto', pose: 'quieto', ojos: 'normal', mejillas: false },
  { id: 'M0-E01-47', t: 'dialogo' },
  { id: 'M0-E01-48', t: 'gesto', ojos: 'apagados' },
  { id: 'M0-E01-49', t: 'pausa', s: 3 },
  { id: 'M0-E01-50', t: 'gesto', ojos: 'normal' },
  { id: 'M0-E01-50b', t: 'mostrar', que: 'nada' },
  { id: 'M0-E01-51', t: 'dialogo' },
  { id: 'M0-E01-52', t: 'marca', nombre: 'La foto' },

  { id: 'M0-E01-53', t: 'dialogo' },
  { id: 'M0-E01-54', t: 'dialogo' },
  { id: 'M0-E01-55', t: 'pausa', s: 2 },
  { id: 'M0-E01-56', t: 'gesto', pose: 'dedo' },
  { id: 'M0-E01-57', t: 'dialogo' },
  { id: 'M0-E01-58', t: 'dialogo' },
  { id: 'M0-E01-59', t: 'gesto', pose: 'senalaIzq' },
  { id: 'M0-E01-60', t: 'marca', nombre: 'La pregunta' },
];
