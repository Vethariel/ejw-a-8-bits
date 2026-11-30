/**
 * Fuente de mapa de bits de 3×5 píxeles. Cada glifo son 5 filas; en cada
 * fila, el bit 4 es la columna izquierda y el bit 1 la derecha.
 * Las minúsculas se dibujan como mayúsculas y las tildes se omiten.
 */
const GLIFOS: Record<string, readonly number[]> = {
  '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 7, 1, 7],
  '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 1, 1],
  '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
  A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6],
  E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5],
  I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7],
  M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4],
  Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2],
  U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5],
  Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
  ' ': [0, 0, 0, 0, 0], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '=': [0, 7, 0, 7, 0],
  '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], ':': [0, 2, 0, 2, 0], '/': [1, 1, 2, 4, 4],
  '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '|': [2, 2, 2, 2, 2], '×': [0, 5, 2, 5, 0],
  '°': [2, 5, 2, 0, 0], '♯': [5, 7, 5, 7, 5], '#': [5, 7, 5, 7, 5],
  'π': [0, 7, 5, 5, 5], 'ω': [0, 0, 5, 7, 5],
};

export const ALTO_GLIFO = 5;
export const AVANCE_GLIFO = 4;

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
}

export function anchoTexto(texto: string): number {
  const n = [...normalizar(texto)].length;
  return n === 0 ? 0 : n * AVANCE_GLIFO - 1;
}

/** Recorre los píxeles encendidos del texto, con origen en la esquina superior izquierda. */
export function pixelesTexto(texto: string, x0: number, y0: number, pintar: (x: number, y: number) => void): void {
  let x = x0;
  for (const c of normalizar(texto)) {
    const glifo = GLIFOS[c] ?? GLIFOS['?'] ?? [7, 1, 2, 0, 2];
    for (let fila = 0; fila < ALTO_GLIFO; fila++) {
      for (let col = 0; col < 3; col++) {
        if ((glifo[fila] >> (2 - col)) & 1) pintar(x + col, y0 + fila);
      }
    }
    x += AVANCE_GLIFO;
  }
}
