import { silenciado, sonando, volumen } from '../estado/audio';

/**
 * Un solo AudioContext para todo el aplicativo. Los navegadores solo dejan
 * arrancar el audio después de un gesto del usuario, así que se crea la
 * primera vez que alguien pulsa «Escuchar». Como el aplicativo navega sin
 * recargar, el contexto sobrevive al cambiar de módulo.
 *
 * La única etapa después de cada fuente es el volumen general: no hay
 * compresor ni limitador, de modo que lo que se oye es el algoritmo sin
 * alteraciones. Cada experimento normaliza su propia señal.
 */
let contexto: AudioContext | null = null;
let salida: GainNode | null = null;
const worklets = new Map<string, Promise<void>>();

function gananciaGeneral(): number {
  return silenciado.get() ? 0 : volumen.get();
}

function aplicarVolumen(): void {
  if (contexto && salida) salida.gain.setTargetAtTime(gananciaGeneral(), contexto.currentTime, 0.015);
}

volumen.listen(aplicarVolumen);
silenciado.listen(aplicarVolumen);

export async function obtenerAudio(): Promise<{ contexto: AudioContext; salida: GainNode }> {
  if (!contexto || !salida) {
    contexto = new AudioContext({ latencyHint: 'interactive' });
    salida = contexto.createGain();
    salida.gain.value = gananciaGeneral();
    salida.connect(contexto.destination);
  }
  if (contexto.state === 'suspended') await contexto.resume();
  return { contexto, salida };
}

/** Carga un módulo de AudioWorklet una sola vez por URL. */
export function cargarWorklet(ctx: AudioContext, url: string): Promise<void> {
  let carga = worklets.get(url);
  if (!carga) {
    carga = ctx.audioWorklet.addModule(url);
    worklets.set(url, carga);
  }
  return carga;
}

/**
 * Solo una fuente suena a la vez: al tomar la salida, la que estaba
 * sonando recibe la orden de detenerse. La etiqueta se muestra en la
 * barra de transporte.
 */
export function tomarSalida(etiqueta: string, detener: () => void): void {
  const actual = sonando.get();
  if (actual && actual.detener !== detener) actual.detener();
  sonando.set({ etiqueta, detener });
}

export function liberarSalida(detener: () => void): void {
  if (sonando.get()?.detener === detener) sonando.set(null);
}

export function detenerTodo(): void {
  sonando.get()?.detener();
}
