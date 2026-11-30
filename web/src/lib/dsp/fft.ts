/**
 * FFT radix-2 iterativa, en el lugar. Calcula la DFT
 * X_k = Σ_{n=0}^{N−1} x_n e^{−j2πkn/N} sobre los arreglos `re` e `im`.
 * N debe ser potencia de 2.
 */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  if (n !== im.length) throw new Error('re e im deben tener la misma longitud');
  if (n === 0 || (n & (n - 1)) !== 0) throw new Error(`N = ${n} no es potencia de 2`);

  // Permutación por inversión de bits.
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }

  // Mariposas.
  for (let tam = 2; tam <= n; tam <<= 1) {
    const ang = (-2 * Math.PI) / tam;
    const wRe = Math.cos(ang);
    const wIm = Math.sin(ang);
    const mitad = tam >> 1;
    for (let inicio = 0; inicio < n; inicio += tam) {
      let uRe = 1;
      let uIm = 0;
      for (let k = 0; k < mitad; k++) {
        const a = inicio + k;
        const b = a + mitad;
        const tRe = re[b] * uRe - im[b] * uIm;
        const tIm = re[b] * uIm + im[b] * uRe;
        re[b] = re[a] - tRe;
        im[b] = im[a] - tIm;
        re[a] += tRe;
        im[a] += tIm;
        const sig = uRe * wRe - uIm * wIm;
        uIm = uRe * wIm + uIm * wRe;
        uRe = sig;
      }
    }
  }
}

/** DFT directa O(N²), solo como referencia para las pruebas. */
export function dftDirecta(x: ArrayLike<number>): { re: Float64Array; im: Float64Array } {
  const n = x.length;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    for (let m = 0; m < n; m++) {
      const ang = (-2 * Math.PI * k * m) / n;
      re[k] += x[m] * Math.cos(ang);
      im[k] += x[m] * Math.sin(ang);
    }
  }
  return { re, im };
}
