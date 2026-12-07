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
 */

/** Volumen inicial medio bajo de la voz, antes de calibrar. Provisional: diseno.md, pendientes. */
export const VOLUMEN_INICIAL_DB = -12;

const db = (v: number) => Math.pow(10, v / 20);

function limitador(ctx: AudioContext): DynamicsCompressorNode {
  return new DynamicsCompressorNode(ctx, { threshold: -6, knee: 0, ratio: 20, attack: 0.002, release: 0.1 });
}

class AudioTaller {
  ctx: AudioContext | null = null;
  private general!: GainNode;
  private tvVolumen!: GainNode;
  private tvLimitador!: DynamicsCompressorNode;
  private tvAnalizador!: AnalyserNode;
  private stereoVolumen!: GainNode;
  private interfazVolumen!: GainNode;
  private voz: HTMLAudioElement | null = null;
  private tono: { osc: OscillatorNode; g: GainNode } | null = null;
  private muestras = new Float32Array(2048);
  silencio = false;
  vozActiva = true;

  /** Se llama en el gesto de «Pulsa para empezar». */
  async iniciar(): Promise<void> {
    if (!this.ctx) {
      const ctx = new AudioContext({ latencyHint: 'interactive' });
      this.ctx = ctx;
      this.general = new GainNode(ctx, { gain: 1 });
      this.general.connect(ctx.destination);

      this.tvVolumen = new GainNode(ctx, { gain: 0.5 });
      this.tvLimitador = limitador(ctx);
      this.tvAnalizador = new AnalyserNode(ctx, { fftSize: 2048 });
      this.tvVolumen.connect(this.tvLimitador).connect(this.tvAnalizador).connect(this.general);

      this.stereoVolumen = new GainNode(ctx, { gain: db(VOLUMEN_INICIAL_DB) });
      this.stereoVolumen.connect(limitador(ctx)).connect(this.general);

      this.interfazVolumen = new GainNode(ctx, { gain: db(-20) });
      this.interfazVolumen.connect(limitador(ctx)).connect(this.general);

      this.voz = new Audio();
      this.voz.preload = 'auto';
      ctx.createMediaElementSource(this.voz).connect(this.stereoVolumen);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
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
    if (!ctx || this.tono) return;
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

  tocarTono(f: number, a: number): void {
    const ctx = this.ctx;
    if (!ctx || this.tono) return;
    const osc = new OscillatorNode(ctx, { type: 'sine', frequency: f });
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setTargetAtTime(a, ctx.currentTime, 0.03);
    osc.connect(g).connect(this.tvVolumen);
    osc.start();
    this.tono = { osc, g };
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
  }

  volumenParlante(v: number): void {
    if (this.ctx) this.tvVolumen.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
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
