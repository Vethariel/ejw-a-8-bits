/**
 * Los códigos de línea del módulo 8 (Lathi, sec. 6.2): on-off, polar, bipolar
 * (AMI) y Manchester, en NRZ (el pulso dura todo el bit) o RZ (la mitad).
 * Cada bit se describe con dos medios bits: el nivel de la primera mitad y el
 * de la segunda.
 */
import { fft } from './fft';
import { hann } from './transformada';

export type Codigo = 'on-off' | 'polar' | 'bipolar' | 'manchester';

/** Los niveles de cada medio bit (2 por bit). */
export function codificar(bits: ArrayLike<number>, codigo: Codigo, rz: boolean): Int8Array {
  const m = new Int8Array(bits.length * 2);
  let marca = -1; // el bipolar alterna: la primera marca sale +1
  for (let k = 0; k < bits.length; k++) {
    const b = bits[k] ? 1 : 0;
    let a: number;
    let c: number;
    if (codigo === 'manchester') [a, c] = b ? [1, -1] : [-1, 1];
    else {
      let v: number;
      if (codigo === 'on-off') v = b;
      else if (codigo === 'polar') v = b ? 1 : -1;
      else v = b ? (marca = -marca) : 0;
      [a, c] = [v, rz ? 0 : v];
    }
    m[2 * k] = a;
    m[2 * k + 1] = c;
  }
  return m;
}

/** Las violaciones bipolares: dos marcas seguidas (sin contar los ceros) con el mismo signo. Devuelve los bits donde ocurren. */
export function violaciones(medios: Int8Array): number[] {
  const v: number[] = [];
  let ultima = 0;
  for (let k = 0; k < medios.length / 2; k++) {
    const s = medios[2 * k];
    if (!s) continue;
    if (s === ultima) v.push(k);
    ultima = s;
  }
  return v;
}

/** Las rachas sin ninguna transición de al menos `minimo` bits: ahí el receptor pierde el reloj. */
export function rachasSinTransicion(medios: Int8Array, minimo = 4): { desde: number; hasta: number }[] {
  const r: { desde: number; hasta: number }[] = [];
  let inicio = 0;
  for (let h = 1; h <= medios.length; h++) {
    if (h < medios.length && medios[h] === medios[h - 1]) continue;
    // De la mitad `inicio` a la `h − 1`, todo igual.
    const desde = Math.ceil(inicio / 2);
    const hasta = Math.floor(h / 2);
    if (hasta - desde >= minimo) r.push({ desde, hasta });
    inicio = h;
  }
  return r;
}

/** La forma de onda a `muestrasPorBit` muestras por bit. */
export function formaDeOnda(medios: Int8Array, muestrasPorBit: number, amplitud = 1): Float32Array {
  const bits = medios.length / 2;
  const x = new Float32Array(Math.round(bits * muestrasPorBit));
  for (let n = 0; n < x.length; n++) {
    const pos = (n / muestrasPorBit) * 2;
    x[n] = medios[Math.min(medios.length - 1, Math.floor(pos))] * amplitud;
  }
  return x;
}

const sinc = (x: number) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

/**
 * La DEP teórica de la parte continua (Lathi, sec. 6.2), dividida por T_b, en
 * función de u = f·T_b, para bits equiprobables y pulsos de alto 1. El on-off
 * tiene además rayas en n/T_b (ver `rayasOnOff`).
 */
export function depTeorica(codigo: Codigo, rz: boolean, u: number): number {
  if (codigo === 'manchester') return sinc(u / 2) ** 2 * Math.sin((Math.PI * u) / 2) ** 2;
  const P2 = rz ? sinc(u / 2) ** 2 / 4 : sinc(u) ** 2; // |P(f)|²/T_b²
  if (codigo === 'polar') return P2;
  if (codigo === 'on-off') return P2 / 4;
  return P2 * Math.sin(Math.PI * u) ** 2; // bipolar
}

/** Las rayas del on-off: en u = n, con potencia |P(n/T_b)|²/(4T_b²). */
export function rayasOnOff(rz: boolean, hasta: number): { u: number; potencia: number }[] {
  const r: { u: number; potencia: number }[] = [];
  for (let n = 0; n <= hasta; n++) {
    const P2 = rz ? sinc(n / 2) ** 2 / 4 : sinc(n) ** 2;
    if (P2 > 1e-9) r.push({ u: n, potencia: P2 / 4 });
  }
  return r;
}

/**
 * La DEP estimada de una forma de onda con `muestrasPorBit` muestras por bit
 * (periodograma promediado con Hann), dividida por T_b, en u = f·T_b: el
 * bin k está en u = k·muestrasPorBit/N.
 */
export function depEstimada(x: Float32Array, muestrasPorBit: number, N = 1024): Float64Array {
  const w = hann(N);
  let w2 = 0;
  for (const v of w) w2 += v * v;
  const S = new Float64Array(N / 2 + 1);
  let cuantas = 0;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i + N <= x.length; i += N / 2) {
    for (let n = 0; n < N; n++) {
      re[n] = x[i + n] * w[n];
      im[n] = 0;
    }
    fft(re, im);
    for (let k = 0; k <= N / 2; k++) S[k] += re[k] * re[k] + im[k] * im[k];
    cuantas++;
  }
  // S(f) = |X|²/(f_m·Σw²); con f_m = muestrasPorBit/T_b, S/T_b = |X|²/(muestrasPorBit·Σw²).
  for (let k = 0; k <= N / 2; k++) S[k] /= cuantas * muestrasPorBit * w2;
  return S;
}

/** La partitura en bits: por nota, la voz (2 bits), la fila (4), el paso (4) y el largo (2). */
export function bitsDePartitura(notas: readonly { voz: string; fila: number; paso: number; largo?: number }[]): Uint8Array {
  const voces: Record<string, number> = { melodia: 1, bajo: 2, percusion: 3 };
  const bits: number[] = [];
  const poner = (v: number, n: number) => {
    for (let k = n - 1; k >= 0; k--) bits.push((v >> k) & 1);
  };
  for (const n of notas) {
    poner(voces[n.voz] ?? 0, 2);
    poner(n.fila, 4);
    poner(n.paso, 4);
    poner(Math.min(3, (n.largo ?? 1) - 1), 2);
  }
  return Uint8Array.from(bits);
}
