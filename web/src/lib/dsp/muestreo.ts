/**
 * El muestreador del módulo 5 (Lathi, sec. 5.1): muestrear a f_s, con o sin
 * filtro antialiasing antes, y reconstruir con escalones (retención) o con un
 * filtro pasa bajas en f_s/2. Trabaja sobre señales ya digitales a la tasa del
 * navegador (f_m), mucho más alta que la f_s que se estudia.
 */
import { butterworth, filtrar } from './filtros';

/** El alias de f muestreada a f_s: f_a = |f − k·f_s|, con k el entero que deja f_a en [0, f_s/2]. */
export function alias(f: number, fs: number): number {
  return Math.abs(f - Math.round(f / fs) * fs);
}

/**
 * Los filtros de antialiasing y de reconstrucción: Butterworth de orden 16 con
 * corte en 0,42·f_s, para que ya corten de verdad pasado f_s/2 (uno de orden 8
 * en 0,45·f_s solo atenúa 24 dB a 5 kHz con f_s = 8 kHz: el alias se seguiría oyendo).
 */
export const CORTE_RELATIVO = 0.42;
export const ORDEN_FILTROS = 16;

/**
 * Filtra un bucle sin el arranque: se filtra dos vueltas seguidas y se queda
 * la segunda, que ya está en régimen.
 */
export function filtrarBucle(x: Float32Array, fc: number, fm: number): Float32Array {
  if (fc >= fm / 2) return x.slice();
  const s = butterworth('pasa-bajas', ORDEN_FILTROS, fc, fm);
  const doble = new Float64Array(x.length * 2);
  doble.set(x);
  doble.set(x, x.length);
  const y = filtrar(s, doble);
  return Float32Array.from(y.subarray(x.length));
}

/**
 * Muestrea un bucle a f_s y lo devuelve a la tasa f_m:
 * 1. antialiasing (opcional): pasa bajas en 0,42·f_s;
 * 2. muestreo y retención: cada muestra se queda hasta la siguiente (escalones);
 * 3. reconstrucción con filtro (opcional): pasa bajas en 0,42·f_s.
 */
export function muestrearBucle(
  x: Float32Array,
  fm: number,
  fs: number,
  { antialias, reconstruccion }: { antialias: boolean; reconstruccion: 'escalones' | 'filtro' },
): Float32Array {
  const entrada = antialias ? filtrarBucle(x, CORTE_RELATIVO * fs, fm) : x;
  const y = new Float32Array(entrada.length);
  const L = entrada.length;
  for (let m = 0; m < L; m++) {
    // El instante de la última muestra tomada, y el valor de la señal ahí (interpolado).
    const tk = Math.floor((m / fm) * fs) / fs;
    const pos = tk * fm;
    const i = Math.floor(pos);
    const frac = pos - i;
    y[m] = entrada[i % L] * (1 - frac) + entrada[(i + 1) % L] * frac;
  }
  return reconstruccion === 'filtro' ? filtrarBucle(y, CORTE_RELATIVO * fs, fm) : y;
}

/** Un tono (o una cuadrada de armónicos impares hasta 20 kHz) en un bucle de `segundos`, con f entera para que cierre. */
export function bucleTono(f: number, fm: number, segundos: number, forma: 'tono' | 'cuadrada', A = 0.3): Float32Array {
  const L = Math.round(fm * segundos);
  const x = new Float32Array(L);
  const armonicos = forma === 'tono' ? [1] : Array.from({ length: Math.floor(20000 / f) }, (_, k) => k + 1).filter((n) => n % 2);
  for (const n of armonicos) {
    const a = forma === 'tono' ? A : (A * 4) / (Math.PI * n) * 0.8;
    const w = (2 * Math.PI * n * f) / fm;
    for (let m = 0; m < L; m++) x[m] += a * Math.sin(w * m);
  }
  return x;
}
