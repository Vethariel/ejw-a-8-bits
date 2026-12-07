/**
 * Modelo de una escena del guion (docs/guion/<módulo>/<escena>.md), tal como
 * la escriben el escritor y el equipo. El formato está en docs/narrativa.md,
 * «Instrucciones del guion», y en docs/diseno.md, pendiente «Formato del guion».
 */

/** Lista cerrada de instrucciones (narrativa.md, «Instrucciones del guion»). */
export const INSTRUCCIONES = [
  'mostrar',
  'anotar',
  'dialogo',
  'gesto',
  'accion',
  'sonido',
  'pausa',
  'esperar',
  'pedir',
  'reto',
  'retro',
  'reaccion',
  'manual',
  'marca',
] as const;
export type Instruccion = (typeof INSTRUCCIONES)[number];

/** Mecánicas de reto (herramientas.md, «Mecánicas de reto»), más «predecir». */
export const MECANICAS = [
  'opcion-multiple',
  'predecir',
  'marcar',
  'ajustar',
  'comparar-ab',
  'reconocer',
  'construir',
  'detectar-error',
] as const;

/** Un nodo anidado bajo una instrucción: `clave: valor`, con hijos más sangrados. */
export interface Nodo {
  clave: string;
  /** El valor sin comillas ni comentario; vacío si la clave solo abre hijos. */
  valor: string;
  /** Si el valor iba entre comillas: es texto que dice Stereo o que ve el estudiante. */
  citado: boolean;
  /** Si la línea empezaba con «- » (elemento de una lista). */
  item: boolean;
  comentario?: string;
  hijos: Nodo[];
  linea: number;
}

export interface Paso {
  /** Identificador único, por ejemplo M0-E05-29. */
  id: string;
  tipo: string;
  /** Lo que sigue a «tipo:», sin comillas ni comentario. */
  valor: string;
  citado: boolean;
  comentario?: string;
  /** El último comentario de sección («# La bienvenida») antes del paso. */
  seccion?: string;
  hijos: Nodo[];
  linea: number;
}

export interface Escena {
  /** M0-E05 */
  id: string;
  titulo: string;
  archivo: string;
  /** Fecha de aprobación, si el archivo la declara. */
  aprobada?: string;
  momento?: string;
  emocion?: string;
  /** Cabecera del bloque: escena, objetivos, herramientas, terminos, sonido… */
  cabecera: Record<string, string | string[]>;
  pasos: Paso[];
}

export interface Problema {
  nivel: 'error' | 'aviso';
  escena: string;
  /** Identificador del paso, si el problema es de un paso. */
  paso?: string;
  linea?: number;
  mensaje: string;
}
