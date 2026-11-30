/** Número complejo z = re + j·im. */
export interface Complejo {
  re: number;
  im: number;
}

export const complejo = (re: number, im = 0): Complejo => ({ re, im });

/** e^{jθ} = cos θ + j sen θ (identidad de Euler). */
export const expj = (theta: number): Complejo => ({ re: Math.cos(theta), im: Math.sin(theta) });

export const sumar = (a: Complejo, b: Complejo): Complejo => ({ re: a.re + b.re, im: a.im + b.im });

export const escalar = (a: Complejo, k: number): Complejo => ({ re: a.re * k, im: a.im * k });

export const multiplicar = (a: Complejo, b: Complejo): Complejo => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});

export const conjugado = (a: Complejo): Complejo => ({ re: a.re, im: -a.im });

export const magnitud = (a: Complejo): number => Math.hypot(a.re, a.im);

export const argumento = (a: Complejo): number => Math.atan2(a.im, a.re);
