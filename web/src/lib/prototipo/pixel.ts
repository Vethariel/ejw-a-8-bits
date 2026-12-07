/**
 * Prototipo del taller: utilidades de pixel art.
 *
 * El taller se dibuja en un lienzo de 400 × 225 píxeles y se amplía ×4 hasta
 * el escenario de 1600 × 900, sin suavizado. Así cada píxel del dibujo es un
 * bloque de 4 × 4 en pantalla, como en una consola de 8 bits.
 */

export const ANCHO_PX = 400;
export const ALTO_PX = 225;
export const AMPLIACION = 4;

/**
 * Paleta del marco (el taller). Pocos colores, como en una consola de 8 bits.
 * La paleta de las pantallas de fósforo es otra: src/lib/graficas/paleta.ts.
 */
export const TALLER = {
  sombra: '#1a0f0a',
  contorno: '#2a1a10',
  maderaOscura: '#4a2a18',
  madera: '#6e4026',
  maderaClara: '#9a6236',
  latonOscuro: '#8a6420',
  laton: '#c9a03a',
  latonClaro: '#f0d27a',
  cobre: '#b5582c',
  cobreOscuro: '#7a3418',
  papel: '#e8d9b0',
  papelSombra: '#c4b088',
  tinta: '#3a2e28',
  ambar: '#ffb347',
  ambarClaro: '#ffe1a0',
  tela: '#7d6e52',
  telaSombra: '#5a4e38',
  sello: '#a3282a',
  placa: '#2f5a3a',
  placaClara: '#3f7a4c',
  chip: '#1c1c22',
  vidrio: '#141a1c',
  vidrioBrillo: '#2c3a3e',
  rosa: '#ff8fa3',
} as const;

export type Color = string;

/** Pincel sobre un lienzo de píxeles: todas las coordenadas son enteras. */
export class Pincel {
  constructor(readonly ctx: CanvasRenderingContext2D) {
    ctx.imageSmoothingEnabled = false;
  }

  rect(x: number, y: number, w: number, h: number, c: Color): void {
    this.ctx.fillStyle = c;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  px(x: number, y: number, c: Color): void {
    this.rect(x, y, 1, 1, c);
  }

  /** Rectángulo con contorno de 1 px, luz arriba y sombra abajo. */
  caja(x: number, y: number, w: number, h: number, relleno: Color, luz?: Color, sombra?: Color, contorno: Color = TALLER.contorno): void {
    this.rect(x, y, w, h, contorno);
    this.rect(x + 1, y + 1, w - 2, h - 2, relleno);
    if (luz) this.rect(x + 1, y + 1, w - 2, 1, luz);
    if (sombra) this.rect(x + 1, y + h - 2, w - 2, 1, sombra);
  }

  /** Línea de píxeles (Bresenham). */
  linea(x0: number, y0: number, x1: number, y1: number, c: Color): void {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, c);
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
    }
  }

  /** Disco relleno. */
  disco(cx: number, cy: number, r: number, c: Color): void {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.px(cx + x, cy + y, c);
  }

  /** Engranaje quieto: los engranajes nunca giran junto a una gráfica (diseno.md). */
  engranaje(cx: number, cy: number, r: number, dientes: number, c: Color, luz: Color, sombra: Color): void {
    for (let y = -r - 2; y <= r + 2; y++)
      for (let x = -r - 2; x <= r + 2; x++) {
        const d = Math.hypot(x, y);
        const a = Math.atan2(y, x);
        const diente = Math.cos(a * dientes) > 0.2;
        if (d <= r || (diente && d <= r + 2)) {
          const borde = d > r - 1 && !(diente && d <= r + 1);
          this.px(cx + x, cy + y, borde ? TALLER.contorno : y < -x ? luz : c);
        }
      }
    this.disco(cx, cy, Math.max(1, Math.round(r * 0.45)), sombra);
    this.disco(cx, cy, Math.max(1, Math.round(r * 0.2)), TALLER.contorno);
  }

  /** Relleno tramado (un píxel sí, uno no): luz y sombras sin degradados. */
  trama(x: number, y: number, w: number, h: number, c: Color, fase = 0): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j + fase) % 2 === 0) this.px(x + i, y + j, c);
  }
}
