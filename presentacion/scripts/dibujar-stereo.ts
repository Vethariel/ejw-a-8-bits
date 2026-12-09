/**
 * Dibuja a Stereo con el mismo código del taller (web/src/lib/prototipo/stereo.ts)
 * y guarda un PNG por aspecto en public/img/stereo/, a tamaño de píxel (1 px del
 * dibujo = 1 px del PNG). Las diapositivas lo amplían sin suavizado.
 *
 * Uso (en presentacion/): npm run stereo
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { Pincel } from '../../web/src/lib/prototipo/pixel.ts';
import { dibujarStereo, type AspectoStereo } from '../../web/src/lib/prototipo/stereo.ts';

const SALIDA = join(dirname(fileURLToPath(import.meta.url)), '../public/img/stereo');

/** Los aspectos que usan las diapositivas. */
const ASPECTOS: Record<string, Omit<AspectoStereo, 't'>> = {
  saludo: { pose: 'saludo', ojos: 'feliz', mejillas: true, hablando: false },
  senala: { pose: 'senala', ojos: 'normal', mejillas: false, hablando: true },
  pecho: { pose: 'pecho', ojos: 'tierno', mejillas: true, hablando: true },
  dedo: { pose: 'dedo', ojos: 'duda', mejillas: false, hablando: true },
  brazos: { pose: 'brazos', ojos: 'estrellas', mejillas: true, hablando: true },
};

/** Lienzo en memoria: solo lo que usa Pincel (fillStyle y fillRect). */
class Lienzo {
  fillStyle = '#000000';
  imageSmoothingEnabled = false;
  readonly datos: Uint8Array;
  constructor(readonly ancho: number, readonly alto: number) {
    this.datos = new Uint8Array(ancho * alto * 4);
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const c = this.fillStyle.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
    for (let j = Math.max(0, y); j < Math.min(this.alto, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.ancho, x + w); i++) {
        const k = (j * this.ancho + i) * 4;
        this.datos.set([r, g, b, 255], k);
      }
  }
}

function recortar(l: Lienzo) {
  let x0 = l.ancho, y0 = l.alto, x1 = -1, y1 = -1;
  for (let y = 0; y < l.alto; y++)
    for (let x = 0; x < l.ancho; x++)
      if (l.datos[(y * l.ancho + x) * 4 + 3]) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y);
        x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
  return { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function crc32(buf: Uint8Array) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function trozo(tipo: string, datos: Uint8Array) {
  const t = Buffer.concat([Buffer.from(tipo, 'ascii'), Buffer.from(datos)]);
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(t));
  return Buffer.concat([largo, t, crc]);
}

function png(l: Lienzo, r: { x0: number; y0: number; w: number; h: number }) {
  const filas = Buffer.alloc((r.w * 4 + 1) * r.h);
  for (let y = 0; y < r.h; y++) {
    const fila = y * (r.w * 4 + 1);
    const desde = ((r.y0 + y) * l.ancho + r.x0) * 4;
    filas.set(l.datos.subarray(desde, desde + r.w * 4), fila + 1);
  }
  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(r.w, 0);
  cabecera.writeUInt32BE(r.h, 4);
  cabecera.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    trozo('IHDR', cabecera),
    trozo('IDAT', deflateSync(filas)),
    trozo('IEND', new Uint8Array()),
  ]);
}

mkdirSync(SALIDA, { recursive: true });
for (const [nombre, aspecto] of Object.entries(ASPECTOS)) {
  const lienzo = new Lienzo(120, 100);
  // t = 0: ojos abiertos; con «hablando», algunas ranuras del pecho encendidas.
  dibujarStereo(new Pincel(lienzo as unknown as CanvasRenderingContext2D), 40, 20, { ...aspecto, t: 0 });
  const r = recortar(lienzo);
  writeFileSync(join(SALIDA, `${nombre}.png`), png(lienzo, r));
  console.log(`${nombre}.png ${r.w}×${r.h}`);
}
