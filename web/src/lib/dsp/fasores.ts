import { type Complejo, escalar, expj, magnitud, sumar } from './complejo';

/** Una componente sinusoidal A·cos(2πft + φ). La fase está en radianes. */
export interface Fasor {
  frecuencia: number;
  amplitud: number;
  fase: number;
}

const DOS_PI = 2 * Math.PI;

/** x(t) = Σ A_k cos(2π f_k t + φ_k). */
export function valor(fasores: readonly Fasor[], t: number): number {
  let x = 0;
  for (const { frecuencia, amplitud, fase } of fasores) {
    x += amplitud * Math.cos(DOS_PI * frecuencia * t + fase);
  }
  return x;
}

/** Ángulo instantáneo θ(t) = 2πft + φ. */
export function angulo(fasor: Fasor, t: number): number {
  return DOS_PI * fasor.frecuencia * t + fasor.fase;
}

/** Fasor giratorio A·e^{j(2πft + φ)}; su parte real es la sinusoide. */
export function fasorGiratorio(fasor: Fasor, t: number): Complejo {
  return escalar(expj(angulo(fasor, t)), fasor.amplitud);
}

/** Cota del valor absoluto de x(t): Σ |A_k|. */
export function amplitudMaxima(fasores: readonly Fasor[]): number {
  return fasores.reduce((s, f) => s + Math.abs(f.amplitud), 0);
}

export interface LineaEspectral {
  frecuencia: number;
  /** Coeficiente complejo D de e^{j2πft} en el espectro bilateral. */
  coeficiente: Complejo;
}

/**
 * Espectro bilateral de una suma de sinusoides reales:
 * A cos(2πft + φ) = (A/2)e^{jφ}e^{j2πft} + (A/2)e^{−jφ}e^{−j2πft}.
 * Los fasores de igual frecuencia se suman como complejos, de modo que
 * dos notas iguales en contrafase se cancelan.
 */
export function espectroBilateral(fasores: readonly Fasor[], tolerancia = 1e-9): LineaEspectral[] {
  const lineas: LineaEspectral[] = [];
  const agregar = (frecuencia: number, d: Complejo) => {
    const existente = lineas.find((l) => Math.abs(l.frecuencia - frecuencia) < tolerancia);
    if (existente) existente.coeficiente = sumar(existente.coeficiente, d);
    else lineas.push({ frecuencia, coeficiente: d });
  };
  for (const { frecuencia, amplitud, fase } of fasores) {
    if (frecuencia === 0) {
      agregar(0, escalar(expj(fase), amplitud));
      continue;
    }
    agregar(frecuencia, escalar(expj(fase), amplitud / 2));
    agregar(-frecuencia, escalar(expj(-fase), amplitud / 2));
  }
  return lineas
    .filter((l) => magnitud(l.coeficiente) > 1e-9)
    .sort((a, b) => a.frecuencia - b.frecuencia);
}

/** Número máximo de fasores que suena a la vez. */
export const MAX_FASORES = 8;

/**
 * Sintetizador de fasores muestra a muestra. Lo usa el AudioWorklet, así
 * que lo que se oye es exactamente este código, y las pruebas lo verifican
 * contra la fórmula x(t).
 *
 * Los cambios de amplitud, fase y ganancia se suavizan con un filtro de un
 * polo (constante de tiempo `suavizado`, en segundos) para evitar clics.
 * La frecuencia cambia al instante, pero el ángulo acumulado es continuo.
 */
export class OsciladorFasores {
  private readonly fs: number;
  private readonly k: number;
  private readonly angulos = new Float64Array(MAX_FASORES);
  private readonly frecuencias = new Float64Array(MAX_FASORES);
  private readonly amplitudes = new Float64Array(MAX_FASORES);
  private readonly fases = new Float64Array(MAX_FASORES);
  private readonly amplitudesObjetivo = new Float64Array(MAX_FASORES);
  private readonly fasesObjetivo = new Float64Array(MAX_FASORES);
  private ganancia = 0;
  private gananciaObjetivo = 0;

  constructor(fs: number, suavizado = 0.005) {
    this.fs = fs;
    this.k = suavizado > 0 ? 1 - Math.exp(-1 / (suavizado * fs)) : 1;
  }

  configurar(fasores: readonly Fasor[], ganancia: number): void {
    for (let i = 0; i < MAX_FASORES; i++) {
      const f = fasores[i];
      if (f) {
        this.frecuencias[i] = f.frecuencia;
        this.amplitudesObjetivo[i] = f.amplitud;
        this.fasesObjetivo[i] = f.fase;
      } else {
        this.amplitudesObjetivo[i] = 0;
      }
    }
    this.gananciaObjetivo = ganancia;
    if (this.k === 1) {
      this.amplitudes.set(this.amplitudesObjetivo);
      this.fases.set(this.fasesObjetivo);
      this.ganancia = ganancia;
    }
  }

  /** Llena `salida` con las siguientes muestras de x(t)·ganancia. */
  procesar(salida: Float32Array): void {
    const { k, fs } = this;
    for (let n = 0; n < salida.length; n++) {
      this.ganancia += (this.gananciaObjetivo - this.ganancia) * k;
      let x = 0;
      for (let i = 0; i < MAX_FASORES; i++) {
        this.amplitudes[i] += (this.amplitudesObjetivo[i] - this.amplitudes[i]) * k;
        this.fases[i] += (this.fasesObjetivo[i] - this.fases[i]) * k;
        if (this.amplitudes[i] !== 0) {
          x += this.amplitudes[i] * Math.cos(this.angulos[i] + this.fases[i]);
        }
        this.angulos[i] = (this.angulos[i] + (DOS_PI * this.frecuencias[i]) / fs) % DOS_PI;
      }
      salida[n] = x * this.ganancia;
    }
  }
}
