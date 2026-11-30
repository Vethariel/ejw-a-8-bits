import type { Fasor } from '../dsp/fasores';
import type { MensajeFasores } from './worklets/fasores.worklet';
import urlWorklet from './worklets/fasores.worklet.ts?worker&url';
import { cargarWorklet, obtenerAudio } from './contexto';

/** Fuente de audio que sintetiza una suma de fasores en un AudioWorklet. */
export class FuenteFasores {
  private constructor(private readonly nodo: AudioWorkletNode) {}

  static async crear(): Promise<FuenteFasores> {
    const { contexto, salida } = await obtenerAudio();
    await cargarWorklet(contexto, urlWorklet);
    const nodo = new AudioWorkletNode(contexto, 'fasores', {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [1],
    });
    nodo.connect(salida);
    return new FuenteFasores(nodo);
  }

  private enviar(m: MensajeFasores): void {
    this.nodo.port.postMessage(m);
  }

  configurar(fasores: Fasor[], ganancia: number): void {
    this.enviar({ tipo: 'configurar', fasores, ganancia });
  }

  /** Baja la ganancia con suavidad y luego libera el nodo. */
  detener(): void {
    this.enviar({ tipo: 'configurar', fasores: [], ganancia: 0 });
    setTimeout(() => {
      this.enviar({ tipo: 'terminar' });
      this.nodo.disconnect();
    }, 80);
  }
}
