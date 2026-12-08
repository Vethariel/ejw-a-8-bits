/**
 * Audio del prototipo: las tres salidas del taller (diseno.md, «Las salidas
 * del taller»).
 *
 * - Parlante del televisor: experimentos y consola. Es la única salida que
 *   mide la barrita y la única que activa los avisos.
 * - Stereo: voz, rodilla, risita y tarareo. No mueve el medidor.
 * - Interfaz: clics y bloques que se encienden. Calla mientras suena el
 *   televisor.
 *
 * Cada salida tiene su limitador. Nada suena antes del primer gesto
 * («Pulsa para empezar»).
 *
 * Encima de todo van los dos volúmenes de Ajustes, fuera de la ficción: el de
 * Stereo (voz y sonidos de Stereo) y el de las herramientas (el parlante del
 * televisor y la interfaz). El de las herramientas actúa después del medidor,
 * así que la barrita y los retos en dB no cambian con él.
 */

/** Los volúmenes de Ajustes, de 0 a 1. */
export interface Ajustes {
  stereo: number;
  herramientas: number;
}
export const AJUSTES_INICIALES: Ajustes = { stereo: 1, herramientas: 0.5 };
const CLAVE_AJUSTES = 'ejw8.ajustes';

function leerAjustes(): Ajustes {
  try {
    const t = typeof localStorage !== 'undefined' ? localStorage.getItem(CLAVE_AJUSTES) : null;
    if (t) return { ...AJUSTES_INICIALES, ...JSON.parse(t) };
  } catch {
    // Sin almacenamiento, valen los iniciales.
  }
  return { ...AJUSTES_INICIALES };
}

/** Rango de la perilla del parlante: del mínimo (un susurro) al máximo. */
export const PERILLA_MIN_DB = -40;

/** Tono de referencia (M0-E02): siempre igual, para medir con calma. */
export const TONO_REFERENCIA = { f: 1000, a: 0.3 };

const db = (v: number) => Math.pow(10, v / 20);

/** Ganancia del parlante para una posición de la perilla (0 a 1). */
export const gananciaPerilla = (v: number) => db(PERILLA_MIN_DB * (1 - v));

function limitador(ctx: AudioContext): DynamicsCompressorNode {
  return new DynamicsCompressorNode(ctx, { threshold: -6, knee: 0, ratio: 20, attack: 0.002, release: 0.1 });
}

class AudioTaller {
  ctx: AudioContext | null = null;
  private general!: GainNode;
  private tvVolumen!: GainNode;
  /** Por aquí entra todo lo que suena por el televisor; el banco de filtros (M4) se intercala detrás. */
  private entradaTv!: GainNode;
  private filtro: { entrada: AudioNode; salida: AudioNode } | null = null;
  private tvLimitador!: DynamicsCompressorNode;
  private tvAnalizador!: AnalyserNode;
  private stereoVolumen!: GainNode;
  private interfazVolumen!: GainNode;
  private herramientasVolumen!: GainNode;
  private voz: HTMLAudioElement | null = null;
  private tono: { osc: OscillatorNode; g: GainNode } | null = null;
  private muestras = new Float32Array(2048);
  silencio = false;
  vozActiva = true;
  /** Los volúmenes de Ajustes; se guardan entre visitas. */
  ajustes: Ajustes = leerAjustes();
  /** Posición de la perilla del parlante, de 0 a 1; se conserva entre pantallas. */
  perilla = 0.6;
  /** Dónde estaba la perilla antes de bajarla al mínimo para calibrar (M0-E02), hasta que se calibre. */
  perillaPrevia: number | null = null;
  /** Si el estudiante ya calibró el parlante (M0-E02): la voz sigue la perilla. */
  calibrado = false;
  /** La rayita de referencia del medidor, en dB (M0-E07-53); null si no hay. */
  rayitaDb: number | null = null;
  /** Una marca de meta en el medidor, en dB (M0-E08-78: «−10 dB»); null si no hay. */
  marcaDb: number | null = null;
  /** El medidor tapado con el trapito, para decidir de oído (M0-E08-32). */
  medidorTapado = false;
  /** Qué suena ahora por el televisor, si algo. */
  fuente: 'generador' | 'referencia' | 'fasores' | 'mezclador' | null = null;

  /** Se llama en el gesto de «Pulsa para empezar». */
  async iniciar(): Promise<void> {
    if (!this.ctx) {
      const ctx = new AudioContext({ latencyHint: 'interactive' });
      this.ctx = ctx;
      this.general = new GainNode(ctx, { gain: 1 });
      this.general.connect(ctx.destination);
      this.herramientasVolumen = new GainNode(ctx, { gain: this.ajustes.herramientas });
      this.herramientasVolumen.connect(this.general);

      this.tvVolumen = new GainNode(ctx, { gain: gananciaPerilla(this.perilla) });
      this.entradaTv = new GainNode(ctx, { gain: 1 });
      this.entradaTv.connect(this.tvVolumen);
      this.tvLimitador = limitador(ctx);
      this.tvAnalizador = new AnalyserNode(ctx, { fftSize: 2048 });
      this.tvVolumen.connect(this.tvLimitador).connect(this.tvAnalizador).connect(this.herramientasVolumen);

      this.stereoVolumen = new GainNode(ctx, { gain: this.ajustes.stereo });
      this.stereoVolumen.connect(limitador(ctx)).connect(this.general);

      this.interfazVolumen = new GainNode(ctx, { gain: db(-20) });
      this.interfazVolumen.connect(limitador(ctx)).connect(this.herramientasVolumen);

      this.voz = new Audio();
      this.voz.preload = 'auto';
      ctx.createMediaElementSource(this.voz).connect(this.stereoVolumen);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  /** Cambia un volumen de Ajustes (0 a 1) y lo guarda. */
  fijarAjuste(cual: keyof Ajustes, v: number): void {
    this.ajustes = { ...this.ajustes, [cual]: Math.min(1, Math.max(0, v)) };
    try {
      localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(this.ajustes));
    } catch {
      // Sin almacenamiento, el ajuste vale hasta recargar.
    }
    if (!this.ctx) return;
    const nodo = cual === 'stereo' ? this.stereoVolumen : this.herramientasVolumen;
    nodo.gain.setTargetAtTime(this.ajustes[cual], this.ctx.currentTime, 0.03);
  }

  alternarSilencio(): boolean {
    this.silencio = !this.silencio;
    if (this.ctx) this.general.gain.setTargetAtTime(this.silencio ? 0 : 1, this.ctx.currentTime, 0.02);
    return this.silencio;
  }

  // ── Stereo ──────────────────────────────────────────────────────────

  hablar(url: string, alTerminar: () => void): void {
    if (!this.voz || !this.vozActiva) return;
    this.voz.onended = alTerminar;
    this.voz.src = url;
    this.voz.currentTime = 0;
    void this.voz.play().catch(() => alTerminar());
  }

  /** Avance de la línea que suena, de 0 a 1; null si no hay voz sonando. */
  progresoVoz(): number | null {
    const v = this.voz;
    if (!v || !v.src || !Number.isFinite(v.duration) || v.duration === 0) return null;
    return v.ended ? 1 : v.currentTime / v.duration;
  }

  callar(): void {
    if (!this.voz) return;
    this.voz.onended = null;
    this.voz.pause();
  }

  pausarVoz(): void {
    this.voz?.pause();
  }

  reanudarVoz(): void {
    if (this.voz && this.voz.src && !this.voz.ended && this.voz.currentTime > 0) void this.voz.play();
  }

  // ── Interfaz ────────────────────────────────────────────────────────

  /** Clic de latón: corto y bajo. Calla si suena el televisor. */
  clic(agudo = false): void {
    const ctx = this.ctx;
    if (!ctx || this.tono || this.fasores) return;
    const t = ctx.currentTime;
    const osc = new OscillatorNode(ctx, { type: 'square', frequency: agudo ? 1400 : 900 });
    osc.frequency.exponentialRampToValueAtTime(agudo ? 1800 : 420, t + 0.04);
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g).connect(this.interfazVolumen);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  // ── Parlante del televisor ─────────────────────────────────────────

  get sonando(): boolean {
    return this.tono !== null;
  }

  /** `fundido`: constante de tiempo de la entrada, en segundos (un tono de 5 Hz entra en unos 2 s, M0-E11-20). */
  tocarTono(f: number, a: number, fundido = 0.03): void {
    const ctx = this.ctx;
    if (!ctx || this.tono) return;
    this.pararFasores();
    const osc = new OscillatorNode(ctx, { type: 'sine', frequency: f });
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setTargetAtTime(a, ctx.currentTime, fundido);
    osc.connect(g).connect(this.entradaTv);
    osc.start();
    this.tono = { osc, g };
    this.fuente = 'generador';
  }

  /**
   * Un tono periódico con armónicos (M2, el mezclador): Σ Cₙ cos(nω₀t + θₙ),
   * con real[n] = Cₙ cos θₙ e imag[n] = −Cₙ sen θₙ. El valor medio (n = 0) no
   * llega al parlante, como en uno de verdad. Va por el mismo camino que el
   * tono del generador: el silencio y pararTono lo callan.
   */
  tocarOnda(f: number, real: Float32Array, imag: Float32Array, a: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.pararTono();
    this.pararVentana();
    this.pararFasores();
    const onda = new PeriodicWave(ctx, { real, imag, disableNormalization: true });
    const osc = new OscillatorNode(ctx, { periodicWave: onda, frequency: f });
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setTargetAtTime(a, ctx.currentTime, 0.03);
    osc.connect(g).connect(this.entradaTv);
    osc.start();
    this.tono = { osc, g };
    this.fuente = 'mezclador';
  }

  /** Cambia los armónicos o la nota del tono que suena; el ángulo sigue continuo. */
  ajustarOnda(f: number, real: Float32Array, imag: Float32Array): void {
    const ctx = this.ctx;
    if (!ctx || !this.tono || this.fuente !== 'mezclador') return;
    this.tono.osc.setPeriodicWave(new PeriodicWave(ctx, { real, imag, disableNormalization: true }));
    this.tono.osc.frequency.setValueAtTime(f, ctx.currentTime);
  }

  ajustarTono(f: number, a: number): void {
    if (!this.ctx || !this.tono) return;
    const t = this.ctx.currentTime;
    this.tono.osc.frequency.setTargetAtTime(f, t, 0.02);
    this.tono.g.gain.setTargetAtTime(a, t, 0.02);
  }

  pararTono(): void {
    if (!this.ctx || !this.tono) return;
    const { osc, g } = this.tono;
    g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    osc.stop(this.ctx.currentTime + 0.2);
    this.tono = null;
    this.fuente = null;
  }

  /** Mueve la perilla del parlante (0 a 1). La voz de Stereo no la sigue: tiene su volumen en Ajustes. */
  fijarPerilla(v: number): void {
    this.perilla = Math.min(1, Math.max(0, v));
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tvVolumen.gain.setTargetAtTime(gananciaPerilla(this.perilla), t, 0.03);
  }

  /** El estudiante confirmó su volumen (M0-E02-22): desde aquí, los experimentos salen a su volumen. */
  calibrar(): void {
    this.calibrado = true;
    this.perillaPrevia = null;
  }

  /** El tono de referencia, por el televisor. Si ya suena, no hace nada. */
  tonoReferencia(): void {
    if (this.fuente === 'referencia') return;
    this.pararTono();
    this.tocarTono(TONO_REFERENCIA.f, TONO_REFERENCIA.a);
    this.fuente = 'referencia';
  }

  /** El botón de silencio del parlante: calla al instante lo que suena por el televisor. */
  callarParlante(): void {
    this.pararTono();
    this.pararVentana();
    this.pararFasores();
  }

  // ── Los fasores (M1, el fasorscopio) ────────────────────────────────
  // Cada fasor suena como A·cos(2πft + ψ) = A cos ψ · cos 2πft − A sen ψ · sen 2πft:
  // un oscilador coseno y uno seno, arrancados juntos y con la misma
  // frecuencia, con una ganancia cada uno. Así la fase cambia sin chasquidos
  // y dos fasores de igual frecuencia en contrafase se cancelan de verdad.
  private fasores: { cos: OscillatorNode; sen: OscillatorNode; gc: GainNode; gs: GainNode }[] | null = null;
  private salidaFasores: GainNode | null = null;

  /** Empieza a sonar la suma de los fasores; todos arrancan con su ángulo en cero, ahora. */
  tocarFasores(lista: readonly { f: number; A: number; psi: number }[]): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.pararTono();
    this.pararVentana();
    this.pararFasores();
    const coseno = new PeriodicWave(ctx, { real: [0, 1], imag: [0, 0], disableNormalization: true });
    const salida = new GainNode(ctx, { gain: 0 });
    salida.gain.setTargetAtTime(1, ctx.currentTime, 0.02);
    salida.connect(this.entradaTv);
    const t = ctx.currentTime + 0.01;
    this.fasores = lista.map(({ f, A, psi }) => {
      const cos = new OscillatorNode(ctx, { periodicWave: coseno, frequency: f });
      const sen = new OscillatorNode(ctx, { type: 'sine', frequency: f });
      const gc = new GainNode(ctx, { gain: A * Math.cos(psi) });
      const gs = new GainNode(ctx, { gain: -A * Math.sin(psi) });
      cos.connect(gc).connect(salida);
      sen.connect(gs).connect(salida);
      cos.start(t);
      sen.start(t);
      return { cos, sen, gc, gs };
    });
    this.salidaFasores = salida;
    this.fuente = 'fasores';
  }

  /** Sigue a las perillas: la frecuencia cambia al instante (el ángulo sigue continuo); amplitud y fase, suaves. */
  ajustarFasores(lista: readonly { f: number; A: number; psi: number }[]): void {
    if (!this.ctx || !this.fasores) return;
    const t = this.ctx.currentTime;
    lista.forEach(({ f, A, psi }, k) => {
      const v = this.fasores?.[k];
      if (!v) return;
      v.cos.frequency.setValueAtTime(f, t);
      v.sen.frequency.setValueAtTime(f, t);
      v.gc.gain.setTargetAtTime(A * Math.cos(psi), t, 0.015);
      v.gs.gain.setTargetAtTime(-A * Math.sin(psi), t, 0.015);
    });
  }

  pararFasores(): void {
    const ctx = this.ctx;
    if (!ctx || !this.fasores || !this.salidaFasores) return;
    this.salidaFasores.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    for (const v of this.fasores) {
      v.cos.stop(ctx.currentTime + 0.15);
      v.sen.stop(ctx.currentTime + 0.15);
    }
    this.fasores = null;
    this.salidaFasores = null;
    if (this.fuente === 'fasores') this.fuente = null;
  }

  // ── La ventana del pip (M0-E09) ────────────────────────────────────
  private ventana: AudioBufferSourceNode | null = null;
  private inicioVentana = 0;
  private duracionVentana = 0;

  get frecuenciaMuestreo(): number {
    return this.ctx?.sampleRate ?? 48000;
  }

  /**
   * Toca una ventana de muestras ya calculada por el parlante: la pantalla del
   * osciloscopio entera, de −1 a +1 s, para que «más tarde» se oiga.
   */
  tocarVentana(muestras: Float32Array): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.pararVentana();
    const buffer = new AudioBuffer({ length: muestras.length, sampleRate: ctx.sampleRate, numberOfChannels: 1 });
    buffer.copyToChannel(muestras as Float32Array<ArrayBuffer>, 0);
    const fuente = new AudioBufferSourceNode(ctx, { buffer });
    this.bucle = false;
    fuente.connect(this.entradaTv);
    fuente.onended = () => {
      if (this.ventana === fuente) this.ventana = null;
    };
    fuente.start();
    this.ventana = fuente;
    this.inicioVentana = ctx.currentTime;
    this.duracionVentana = buffer.duration;
  }

  /** Una vuelta de muestras en bucle, hasta que se pare (M0-E13: la vista previa de {cancion}). */
  tocarBucle(muestras: Float32Array, desde = 0): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.pararVentana();
    const buffer = new AudioBuffer({ length: muestras.length, sampleRate: ctx.sampleRate, numberOfChannels: 1 });
    buffer.copyToChannel(muestras as Float32Array<ArrayBuffer>, 0);
    const fuente = new AudioBufferSourceNode(ctx, { buffer, loop: true });
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setTargetAtTime(1, ctx.currentTime, 0.01);
    fuente.connect(g).connect(this.entradaTv);
    fuente.start(ctx.currentTime, desde * buffer.duration);
    this.ventana = fuente;
    this.inicioVentana = ctx.currentTime - desde * buffer.duration;
    this.duracionVentana = buffer.duration;
    this.bucle = true;
  }
  private bucle = false;

  pararVentana(): void {
    if (!this.ventana) return;
    this.ventana.onended = null;
    this.ventana.stop();
    this.ventana = null;
  }

  /** Cuánto lleva la ventana que suena, de 0 a 1; null si no suena ninguna. */
  progresoVentana(): number | null {
    if (!this.ctx || !this.ventana) return null;
    const p = (this.ctx.currentTime - this.inicioVentana) / this.duracionVentana;
    return this.bucle ? p % 1 : Math.min(1, p);
  }

  /** Si suena un bucle (la vista previa de la canción). */
  get enBucle(): boolean {
    return this.bucle && this.ventana !== null;
  }

  // ── El banco de filtros (M4) ────────────────────────────────────────
  /** Intercala una cadena entre lo que suena y el parlante; reemplaza la anterior. */
  insertarFiltro(entrada: AudioNode, salida: AudioNode): void {
    if (!this.ctx) return;
    this.entradaTv.disconnect();
    this.filtro?.salida.disconnect();
    this.entradaTv.connect(entrada);
    salida.connect(this.tvVolumen);
    this.filtro = { entrada, salida };
  }

  quitarFiltro(): void {
    if (!this.ctx || !this.filtro) return;
    this.entradaTv.disconnect();
    this.filtro.salida.disconnect();
    this.entradaTv.connect(this.tvVolumen);
    this.filtro = null;
  }

  // ── El espectrograma (M3) ───────────────────────────────────────────
  private espectroTv: AnalyserNode | null = null;
  private mic: { stream: MediaStream; analizador: AnalyserNode; fuente: MediaStreamAudioSourceNode } | null = null;
  private sumidero: GainNode | null = null;

  /** Un nodo mudo hacia la salida: mantiene vivos los analizadores que no suenan. */
  private enSumidero(nodo: AudioNode): void {
    const ctx = this.ctx!;
    if (!this.sumidero) {
      this.sumidero = new GainNode(ctx, { gain: 0 });
      this.sumidero.connect(ctx.destination);
    }
    nodo.connect(this.sumidero);
  }

  /** Un analizador sobre lo que sale por el parlante del televisor, antes del volumen de Ajustes. */
  analizadorTv(fftSize: number): AnalyserNode | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    if (!this.espectroTv) {
      this.espectroTv = new AnalyserNode(ctx, { fftSize, smoothingTimeConstant: 0 });
      this.tvAnalizador.connect(this.espectroTv);
      this.enSumidero(this.espectroTv);
    }
    this.espectroTv.fftSize = fftSize;
    return this.espectroTv;
  }

  /**
   * El micrófono, solo hacia un analizador: nunca sale por el parlante (no hay
   * acople). Pide permiso al navegador; si no lo dan, lanza el error.
   */
  async abrirMicrofono(fftSize: number): Promise<AnalyserNode> {
    await this.iniciar();
    const ctx = this.ctx!;
    if (!this.mic) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const fuente = ctx.createMediaStreamSource(stream);
      const analizador = new AnalyserNode(ctx, { fftSize, smoothingTimeConstant: 0 });
      fuente.connect(analizador);
      this.enSumidero(analizador);
      this.mic = { stream, analizador, fuente };
    }
    this.mic.analizador.fftSize = fftSize;
    return this.mic.analizador;
  }

  /**
   * Graba unos segundos del micrófono y los devuelve como muestras a la tasa
   * del taller (M7: «codificar la voz propia»). No suena mientras graba.
   */
  async grabarMicrofono(segundos: number): Promise<Float32Array> {
    await this.iniciar();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    try {
      const grabadora = new MediaRecorder(stream);
      const partes: Blob[] = [];
      grabadora.ondataavailable = (e) => partes.push(e.data);
      const fin = new Promise<void>((listo) => (grabadora.onstop = () => listo()));
      grabadora.start();
      await new Promise((listo) => setTimeout(listo, segundos * 1000));
      grabadora.stop();
      await fin;
      const audio = await this.ctx!.decodeAudioData(await new Blob(partes).arrayBuffer());
      return audio.getChannelData(0).slice();
    } finally {
      for (const t of stream.getTracks()) t.stop();
    }
  }

  cerrarMicrofono(): void {
    if (!this.mic) return;
    this.mic.fuente.disconnect();
    this.mic.analizador.disconnect();
    for (const t of this.mic.stream.getTracks()) t.stop();
    this.mic = null;
  }

  /** El chirrido de la rodilla de Stereo: por su salida, no mueve el medidor (M0-E02). */
  rodilla(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = new OscillatorNode(ctx, { type: 'sawtooth', frequency: 1500 });
    osc.frequency.setValueAtTime(1500, t);
    osc.frequency.linearRampToValueAtTime(2300, t + 0.12);
    osc.frequency.linearRampToValueAtTime(1700, t + 0.3);
    const vibrato = new OscillatorNode(ctx, { frequency: 38 });
    const prof = new GainNode(ctx, { gain: 90 });
    vibrato.connect(prof).connect(osc.frequency);
    const filtro = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2000, Q: 6 });
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.02);
    g.gain.setValueAtTime(0.5, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    osc.connect(filtro).connect(g).connect(this.stereoVolumen);
    osc.start(t);
    vibrato.start(t);
    osc.stop(t + 0.4);
    vibrato.stop(t + 0.4);
  }

  /** Nivel de lo que sale por el parlante, en dBFS (valor RMS). */
  nivelDb(): number {
    if (!this.ctx) return -Infinity;
    this.tvAnalizador.getFloatTimeDomainData(this.muestras);
    let s = 0;
    for (const m of this.muestras) s += m * m;
    return 10 * Math.log10(s / this.muestras.length + 1e-12);
  }

  limitando(): boolean {
    return !!this.ctx && this.tvLimitador.reduction < -0.5;
  }
}

export const audioTaller = new AudioTaller();
