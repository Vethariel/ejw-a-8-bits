import { anchoTexto, pixelesTexto } from './fuente';

/**
 * Lienzo de baja resolución: el canvas mide `ancho × alto` píxeles reales
 * y el CSS lo escala con `image-rendering: pixelated`. Las líneas y los
 * círculos se rasterizan a mano (Bresenham y punto medio) para que no haya
 * antialiasing: cada píxel es un píxel.
 */
export class LienzoPixel {
  readonly ancho: number;
  readonly alto: number;
  private readonly ctx: CanvasRenderingContext2D;
  private colorActual = '';

  constructor(canvas: HTMLCanvasElement, ancho: number, alto: number) {
    canvas.width = ancho;
    canvas.height = alto;
    this.ancho = ancho;
    this.alto = alto;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('El navegador no soporta Canvas 2D');
    this.ctx = ctx;
  }

  private color(c: string): void {
    if (c !== this.colorActual) {
      this.ctx.fillStyle = c;
      this.colorActual = c;
    }
  }

  limpiar(color: string): void {
    this.color(color);
    this.ctx.fillRect(0, 0, this.ancho, this.alto);
  }

  pixel(x: number, y: number, color: string): void {
    this.color(color);
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  rect(x: number, y: number, w: number, h: number, color: string): void {
    this.color(color);
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  /** Línea de Bresenham. Con `punteada`, dibuja un píxel de cada dos. */
  linea(xa: number, ya: number, xb: number, yb: number, color: string, punteada = false): void {
    this.color(color);
    let x0 = Math.round(xa);
    let y0 = Math.round(ya);
    const x1 = Math.round(xb);
    const y1 = Math.round(yb);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let i = 0;
    for (;;) {
      if (!punteada || i % 2 === 0) this.ctx.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
      i++;
    }
  }

  /** Circunferencia por el algoritmo del punto medio. */
  circulo(cx: number, cy: number, radio: number, color: string, punteada = false): void {
    this.color(color);
    const xc = Math.round(cx);
    const yc = Math.round(cy);
    let x = Math.round(radio);
    let y = 0;
    let err = 1 - x;
    let i = 0;
    while (x >= y) {
      if (!punteada || i % 2 === 0) {
        for (const [px, py] of [
          [x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y],
        ]) {
          this.ctx.fillRect(xc + px, yc + py, 1, 1);
        }
      }
      y++;
      i++;
      if (err < 0) err += 2 * y + 1;
      else {
        x--;
        err += 2 * (y - x) + 1;
      }
    }
  }

  /** Texto sobre un recuadro de fondo, para que no se mezcle con las curvas. */
  etiqueta(
    texto: string,
    x: number,
    y: number,
    color: string,
    fondo: string,
    alinear: 'izq' | 'centro' | 'der' = 'izq',
  ): void {
    const w = anchoTexto(texto);
    const x0 = Math.round(alinear === 'izq' ? x : alinear === 'centro' ? x - w / 2 : x - w);
    this.rect(x0 - 1, y - 1, w + 2, 7, fondo);
    this.texto(texto, x0, y, color);
  }

  texto(texto: string, x: number, y: number, color: string, alinear: 'izq' | 'centro' | 'der' = 'izq'): void {
    this.color(color);
    const w = anchoTexto(texto);
    const x0 = Math.round(alinear === 'izq' ? x : alinear === 'centro' ? x - w / 2 : x - w);
    pixelesTexto(texto, x0, Math.round(y), (px, py) => this.ctx.fillRect(px, py, 1, 1));
  }
}
