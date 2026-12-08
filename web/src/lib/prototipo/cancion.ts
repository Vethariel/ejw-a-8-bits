/**
 * La canción del estudiante, {cancion} (M0-E13): tres voces en una cuadrícula
 * corta que vuelve a empezar. Melodía y bajo en notas de la escala (más arriba
 * en su fila, más aguda); percusión en dos golpes. El tecladito de pruebas la
 * toca con un sonido sencillo, sin timbres de chip (narrativa.md).
 */

export type Voz = 'melodia' | 'bajo' | 'percusion';
export interface Nota {
  voz: Voz;
  /** Fila dentro de su voz: 0 es la de más abajo (la más grave). */
  fila: number;
  paso: number;
  /** Cuántos pasos dura; 1 si no se dice. La percusión siempre dura uno. */
  largo?: number;
}

export const largoDe = (n: Nota) => (n.voz === 'percusion' ? 1 : Math.max(1, n.largo ?? 1));
/** La nota de una voz que suena en esa fila y ese paso (la empieza o la sigue). */
export const notaEn = (notas: Nota[], voz: Voz, fila: number, paso: number) =>
  notas.find((n) => n.voz === voz && n.fila === fila && paso >= n.paso && paso < n.paso + largoDe(n));

export const PASOS = 16;
/** Segundos por paso: 16 pasos dan una vuelta de unos 3 s. */
export const DURACION_PASO = 0.19;

/** Las notas de cada fila, en MIDI, de abajo arriba: la escala de la menor (sin sostenidos). */
const ESCALA = (desde: number, cuantas: number) => {
  const pasos = [0, 2, 3, 5, 7, 8, 10]; // la menor natural, desde la
  return Array.from({ length: cuantas }, (_, k) => desde + 12 * Math.floor(k / 7) + pasos[k % 7]);
};
export const FILAS: Record<Voz, { nombre: string; midi: number[]; rotulos: string[] }> = {
  melodia: { nombre: 'Melodía', midi: ESCALA(57, 12), rotulos: [] },
  bajo: { nombre: 'Bajo', midi: ESCALA(45, 7), rotulos: [] },
  percusion: { nombre: 'Percusión', midi: [0, 1], rotulos: ['bombo', 'caja'] },
};
const NOMBRES = ['do', 'do♯', 're', 're♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'];
for (const voz of ['melodia', 'bajo'] as const) FILAS[voz].rotulos = FILAS[voz].midi.map((m) => NOMBRES[m % 12]);

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

export interface Partitura {
  id: string;
  titulo: string;
  autor: string;
  notas: Nota[];
}

/** Una voz escrita como filas por paso (null: silencio). */
const voz = (v: Voz, filas: (number | null)[]): Nota[] => filas.flatMap((fila, paso) => (fila === null ? [] : [{ voz: v, fila, paso }]));
const golpes = (bombo: string, caja: string): Nota[] => [
  ...[...bombo].flatMap((c, paso) => (c === 'x' ? [{ voz: 'percusion' as const, fila: 0, paso }] : [])),
  ...[...caja].flatMap((c, paso) => (c === 'x' ? [{ voz: 'percusion' as const, fila: 1, paso }] : [])),
];

// Filas de la melodía: 0 la3, 1 si3, 2 do4, 3 re4, 4 mi4, 5 fa4, 6 sol4, 7 la4, 8 si4, 9 do5, 10 re5, 11 mi5.
// Filas del bajo: 0 la2, 1 si2, 2 do3, 3 re3, 4 mi3, 5 fa3, 6 sol3.
// Transcripciones cortas y simplificadas, de dominio público; provisionales: el equipo las revisa (narrativa.md, pendientes).
export const PARTITURAS: Partitura[] = [
  {
    id: 'himno',
    titulo: 'Himno de la alegría',
    autor: 'Beethoven, 1824',
    notas: [
      ...voz('melodia', [4, 4, 5, 6, 6, 5, 4, 3, 2, 2, 3, 4, 4, null, 3, 3]),
      ...voz('bajo', [2, null, null, null, 4, null, null, null, 6, null, null, null, 2, null, 6, null]),
      ...golpes('x...x...x...x...', '..x...x...x...x.'),
    ],
  },
  {
    id: 'korobeiniki',
    titulo: 'Korobéiniki',
    autor: 'Canción popular rusa, siglo XIX',
    notas: [
      ...voz('melodia', [11, null, 8, 9, 10, null, 9, 8, 7, null, 7, 9, 11, null, 10, 9]),
      ...voz('bajo', [4, null, 4, null, 0, null, 0, null, 0, null, 0, null, 4, null, 4, null]),
      ...golpes('x.......x.......', '....x.......x...'),
    ],
  },
  {
    id: 'galop',
    titulo: 'Galop infernal («can-can»)',
    autor: 'Offenbach, 1858',
    notas: [
      ...voz('melodia', [2, null, 3, 5, 4, 3, 6, null, 6, null, 6, 7, 4, 5, 3, null]),
      ...voz('bajo', [2, null, 4, null, 2, null, 4, null, 6, null, 3, null, 6, null, 3, null]),
      ...golpes('x.x.x.x.x.x.x.x.', '.x.x.x.x.x.x.x.x'),
    ],
  },
];

/**
 * Las muestras de una vuelta de la canción, para tocarla en bucle: la melodía
 * y el bajo con una onda suave (seno con un poco de su doble), la percusión
 * con un golpecito corto. Con `timbre` (una vuelta de onda, de pico 1), la
 * melodía suena con esa forma: el timbre que armó el mezclador (M2).
 */
export function muestrasCancion(notas: Nota[], fm: number, timbre?: Float32Array): Float32Array {
  const largo = Math.round(PASOS * DURACION_PASO * fm);
  const m = new Float32Array(largo);
  const porPaso = Math.round(DURACION_PASO * fm);
  for (const n of notas) {
    const inicio = n.paso * porPaso;
    if (n.voz === 'percusion') {
      const dura = Math.round((n.fila === 0 ? 0.16 : 0.08) * fm);
      for (let k = 0; k < dura && inicio + k < largo; k++) {
        const t = k / fm;
        const caida = Math.exp(-t / (n.fila === 0 ? 0.05 : 0.025));
        // El bombo: un seno que cae de 120 a 50 Hz; la caja: ruido.
        const v = n.fila === 0 ? Math.sin(2 * Math.PI * (50 * t + (70 * 0.04) * (1 - Math.exp(-t / 0.04)))) : Math.random() * 2 - 1;
        m[inicio + k] += (n.fila === 0 ? 0.45 : 0.18) * caida * v;
      }
      continue;
    }
    const f = hz(FILAS[n.voz].midi[n.fila]);
    const amp = n.voz === 'melodia' ? 0.22 : 0.2;
    const dura = Math.round(DURACION_PASO * (largoDe(n) - 0.08) * fm);
    for (let k = 0; k < dura && inicio + k < largo; k++) {
      const t = k / fm;
      // Una nota larga se sostiene: cae al principio y luego se queda.
      const env = Math.min(1, t / 0.008) * Math.min(1, (dura - k) / (0.02 * fm)) * (0.35 + 0.65 * Math.exp(-t / 0.35));
      const onda =
        timbre && n.voz === 'melodia'
          ? 0.8 * timbre[Math.floor(((f * t) % 1) * timbre.length)]
          : Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t);
      m[inicio + k] += amp * env * onda;
    }
  }
  return m;
}

const iguales = (a: Nota[], b: Nota[]) => {
  const clave = (n: Nota) => `${n.voz}:${n.fila}:${n.paso}:${largoDe(n)}`;
  const sa = new Set(a.map(clave));
  return a.length === b.length && b.every((n) => sa.has(clave(n)));
};

/** El estado de la canción en el editor y lo que queda guardado. */
export interface Cancion {
  camino: 'escrita' | 'sugerida' | null;
  partitura: string | null;
  notas: Nota[];
}

/** El banco con la tabla del editor (M0-E13). */
export interface EstadoEditor {
  editor: boolean;
  cancion: Cancion;
  tira: boolean;
  /** M0-E14: el botón para cargar {cancion} en la EJW-8, y si ya se cargó. */
  cargable?: boolean;
  cargada?: boolean;
  /** M0-E15: la consola girada hacia el estudiante, y desde cuándo lee {cancion} (en silencio: no tiene chip). */
  girada?: boolean;
  leyendo?: number | null;
  placa?: boolean;
  [k: string]: unknown;
}

/** Si el estudiante cambió la partitura sugerida (M0-E13-45). */
export function conCambios(c: Cancion): boolean {
  const original = PARTITURAS.find((p) => p.id === c.partitura);
  return !original || !iguales(original.notas, c.notas);
}

/** Lo que consulta `segun {cancion}`: el camino, y si la sugerida cambió. */
export function clavesDeCancion(c: Cancion): string[] {
  if (!c.camino) return [];
  if (c.camino === 'escrita') return ['escrita'];
  return ['sugerida', conCambios(c) ? 'sugerida-con-cambios' : 'sugerida-sin-cambios'];
}

const CLAVE = 'ejw:cancion';
/** {cancion} se guarda en el navegador (M0-E13-36). */
export function guardarCancion(c: Cancion): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(c));
  } catch {
    /* sin almacenamiento: la canción vive mientras dure la visita */
  }
}
export function leerCancion(): Cancion | null {
  try {
    const t = localStorage.getItem(CLAVE);
    return t ? (JSON.parse(t) as Cancion) : null;
  } catch {
    return null;
  }
}
