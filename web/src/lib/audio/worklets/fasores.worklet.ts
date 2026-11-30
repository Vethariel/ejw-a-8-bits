/// <reference path="./ambiente.d.ts" />
import { OsciladorFasores, type Fasor } from '../../dsp/fasores';

export type MensajeFasores =
  | { tipo: 'configurar'; fasores: Fasor[]; ganancia: number }
  | { tipo: 'terminar' };

/**
 * Envoltorio delgado: todo el cálculo está en OsciladorFasores, que se
 * prueba en src/dsp/fasores.test.ts. Lo que se oye es ese código.
 */
class ProcesadorFasores extends AudioWorkletProcessor {
  private readonly oscilador = new OsciladorFasores(sampleRate);
  private activo = true;

  constructor() {
    super();
    this.port.onmessage = (e: MessageEvent<MensajeFasores>) => {
      const m = e.data;
      if (m.tipo === 'configurar') this.oscilador.configurar(m.fasores, m.ganancia);
      else this.activo = false;
    };
  }

  process(_entradas: Float32Array[][], salidas: Float32Array[][]): boolean {
    const [canal, ...otros] = salidas[0];
    if (canal) {
      this.oscilador.procesar(canal);
      for (const c of otros) c.set(canal);
    }
    return this.activo;
  }
}

registerProcessor('fasores', ProcesadorFasores);
