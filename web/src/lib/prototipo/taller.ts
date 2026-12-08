/**
 * El taller en pixel art (prototipo): las piezas del marco y las dos
 * composiciones de prueba, el banco de M0-E01 y la primera mesa.
 *
 * Todo es quieto salvo Stereo: nada del marco se mueve junto a una gráfica
 * (diseno.md, «Límites del estilo»).
 */
import { ANCHO_PX, Pincel, TALLER as T } from './pixel';

/** Ruido determinista, para la veta de la madera. */
function veta(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function pared(p: Pincel, alto = 180): void {
  const ancho = 25;
  for (let x = 0; x < ANCHO_PX; x += ancho) {
    const base = (x / ancho) % 2 === 0 ? T.madera : '#643a22';
    p.rect(x, 0, ancho, alto, base);
    p.rect(x, 0, 1, alto, T.maderaOscura);
    for (let y = 0; y < alto; y += 3) {
      const v = veta(x, y);
      if (v > 0.82) p.rect(x + 3 + Math.floor(v * 18), y, 2 + Math.floor(v * 4), 1, T.maderaOscura);
    }
    p.px(x + 4, 24, T.contorno);
    p.px(x + 4, alto - 34, T.contorno);
  }
  // Zócalo de la pared, más oscuro.
  p.rect(0, alto - 30, ANCHO_PX, 30, T.maderaOscura);
  p.rect(0, alto - 30, ANCHO_PX, 1, T.contorno);
  p.rect(0, alto - 29, ANCHO_PX, 1, T.madera);
}

export function piso(p: Pincel, desde = 180): void {
  for (let y = desde, fila = 0; y < 225; y += 7, fila++) {
    p.rect(0, y, ANCHO_PX, 7, fila % 2 === 0 ? '#5a3420' : T.maderaOscura);
    p.rect(0, y, ANCHO_PX, 1, T.contorno);
    for (let x = (fila * 37) % 60; x < ANCHO_PX; x += 60) p.rect(x, y, 1, 7, T.contorno);
  }
}

export function tuberia(p: Pincel): void {
  p.rect(0, 8, ANCHO_PX, 6, T.contorno);
  p.rect(0, 9, ANCHO_PX, 4, T.cobre);
  p.rect(0, 9, ANCHO_PX, 1, '#d77a48');
  p.rect(0, 12, ANCHO_PX, 1, T.cobreOscuro);
  for (let x = 30; x < ANCHO_PX; x += 80) p.caja(x, 6, 5, 10, T.laton, T.latonClaro, T.latonOscuro);
  // Bajante y manómetro quieto.
  p.rect(386, 13, 6, 167, T.contorno);
  p.rect(387, 13, 4, 167, T.cobre);
  p.rect(387, 13, 1, 167, '#d77a48');
  p.disco(372, 30, 7, T.contorno);
  p.disco(372, 30, 6, T.laton);
  p.disco(372, 30, 4, T.papel);
  p.linea(372, 30, 375, 27, T.sello);
  p.px(372, 30, T.contorno);
  p.rect(378, 29, 9, 2, T.cobre);
}

export function engranajes(p: Pincel, x: number, y: number): void {
  p.engranaje(x, y, 11, 9, T.latonOscuro, T.laton, T.maderaOscura);
  p.engranaje(x + 18, y + 14, 7, 7, T.cobre, '#d77a48', T.cobreOscuro);
}

/** Cuerda con banderitas: la dibuja el HTML (son botones); aquí solo los clavos. */
export function clavosCuerda(p: Pincel): void {
  p.rect(28, 19, 3, 3, T.laton);
  p.rect(369, 19, 3, 3, T.laton);
}

export function lampara(p: Pincel, x: number, hasta: number): void {
  p.linea(x, 14, x, 40, T.contorno);
  for (let i = 0; i < 8; i++) p.rect(x - 4 - i, 40 + i, 9 + i * 2, 1, i === 0 ? T.latonClaro : i < 6 ? T.laton : T.latonOscuro);
  p.rect(x - 2, 48, 5, 2, T.ambarClaro);
  // Cono de luz ámbar, tramado.
  const ctx = p.ctx;
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (let y = 50; y < hasta; y++) {
    const m = 6 + (y - 50) * 0.55;
    p.trama(x - m, y, m * 2, 1, T.ambar, y);
  }
  ctx.restore();
}

export interface EstadoBanco {
  tela: boolean;
  tapa: boolean;
  placa: boolean;
  foco: 'tablero' | 'foto' | null;
}

export function tablero(p: Pincel, foco: EstadoBanco['foco']): void {
  p.caja(158, 26, 106, 66, T.maderaOscura, T.madera);
  p.rect(161, 29, 100, 60, T.maderaClara);
  p.trama(161, 29, 100, 60, '#8a5630');
  for (const [cx, cy] of [
    [159, 27],
    [261, 27],
    [159, 89],
    [261, 89],
  ])
    p.rect(cx, cy, 2, 2, T.laton);

  // La nota de la fábrica, con su sello.
  p.rect(171, 35, 36, 42, T.papelSombra);
  p.rect(170, 34, 36, 42, T.papel);
  for (let i = 0; i < 6; i++) p.rect(174, 40 + i * 5, i === 0 ? 20 : 26 - (i % 3) * 4, 1, T.tinta);
  p.disco(199, 69, 3, T.sello);
  p.px(198, 68, '#d0484a');
  p.rect(187, 33, 2, 2, T.laton);

  // La foto descolorida de la consola anterior (otra forma, más baja y ancha).
  p.rect(219, 41, 34, 28, T.papelSombra);
  p.rect(218, 40, 34, 28, T.papel);
  p.rect(220, 42, 30, 22, '#8a7458');
  p.rect(224, 54, 22, 7, '#5e4c38');
  p.rect(226, 52, 6, 2, '#5e4c38');
  p.px(240, 57, '#a89070');
  p.px(243, 57, '#a89070');
  p.rect(234, 39, 2, 2, T.laton);

  if (foco) {
    const [x, y, w, h] = foco === 'tablero' ? [168, 32, 40, 46] : [216, 38, 38, 32];
    p.ctx.save();
    p.ctx.globalAlpha = 0.9;
    p.rect(x - 1, y - 1, w + 2, 1, T.ambarClaro);
    p.rect(x - 1, y + h, w + 2, 1, T.ambarClaro);
    p.rect(x - 1, y, 1, h, T.ambarClaro);
    p.rect(x + w, y, 1, h, T.ambarClaro);
    p.ctx.restore();
  }
}

/** El televisor de pruebas, con su parlante. */
export function televisor(p: Pincel, x: number, y: number): void {
  p.caja(x, y, 80, 56, T.madera, T.maderaClara, T.maderaOscura);
  p.rect(x + 5, y + 5, 48, 42, T.contorno);
  p.rect(x + 6, y + 6, 46, 40, T.vidrio);
  p.rect(x + 7, y + 7, 44, 1, T.contorno);
  p.linea(x + 10, y + 12, x + 16, y + 9, T.vidrioBrillo);
  p.linea(x + 10, y + 15, x + 20, y + 10, T.vidrioBrillo);
  // Panel del parlante: rejilla, barrita y perillas de latón.
  p.rect(x + 57, y + 6, 18, 24, T.maderaOscura);
  for (let i = 0; i < 6; i++) p.rect(x + 59, y + 8 + i * 4, 14, 2, T.contorno);
  p.disco(x + 61, y + 38, 3, T.contorno);
  p.disco(x + 61, y + 38, 2, T.laton);
  p.disco(x + 71, y + 38, 3, T.contorno);
  p.disco(x + 71, y + 38, 2, T.laton);
  p.px(x + 66, y + 47, '#5a1a10'); // lucecita del limitador, apagada
  p.rect(x + 2, y + 50, 76, 1, T.latonOscuro);
}

export function ejw8(p: Pincel, x: number, y: number, tapa: boolean): void {
  if (tapa) {
    // La tapa levantada, vista por debajo.
    p.caja(x + 2, y - 14, 52, 14, '#2a1e18', '#3b2c24');
    p.rect(x + 6, y - 10, 44, 1, T.latonOscuro);
  }
  p.caja(x, y, 56, 16, '#3b2c24', '#5a4436');
  p.rect(x + 1, y + 9, 54, 1, T.laton);
  if (tapa) {
    p.rect(x + 2, y + 1, 52, 6, T.placa);
    p.rect(x + 5, y + 2, 6, 3, T.chip);
    p.rect(x + 40, y + 2, 9, 3, T.chip);
    p.rect(x + 22, y + 2, 12, 4, T.placaClara);
    p.rect(x + 23, y + 3, 10, 2, T.contorno); // el zócalo vacío
  } else {
    p.rect(x + 14, y + 2, 24, 2, T.contorno); // ranura del cartucho
  }
  p.px(x + 6, y + 12, '#5a2a10'); // lucecita, apagada
  p.rect(x + 22, y + 12, 12, 2, T.laton); // plaquita del nombre
  p.disco(x + 44, y + 12, 2, T.contorno);
  p.disco(x + 44, y + 12, 1, T.cobre);
  p.disco(x + 50, y + 12, 2, T.contorno);
  p.disco(x + 50, y + 12, 1, T.sello);
}

export function tela(p: Pincel, x: number, y: number): void {
  for (let j = 0; j < 22; j++) {
    const m = Math.min(32, 12 + j * 1.6);
    const c = j < 2 ? '#9a8a6a' : T.tela;
    p.rect(x + 28 - m - 1, y + j, m * 2 + 2, 1, T.contorno);
    p.rect(x + 28 - m, y + j, m * 2, 1, c);
  }
  for (let k = 0; k < 4; k++) p.linea(x + 14 + k * 10, y + 6, x + 8 + k * 13, y + 21, T.telaSombra);
}

/** El osciloscopio y el analizador, pequeños y apagados, sobre el banco. */
export function instrumentosApagados(p: Pincel, x: number, y: number): void {
  p.caja(x, y, 36, 28, T.laton, T.latonClaro, T.latonOscuro);
  p.rect(x + 4, y + 4, 22, 16, T.contorno);
  p.rect(x + 5, y + 5, 20, 14, T.vidrio);
  p.disco(x + 31, y + 8, 2, T.cobre);
  p.disco(x + 31, y + 16, 2, T.cobre);
  p.caja(x + 40, y + 4, 32, 24, T.cobre, '#d77a48', T.cobreOscuro);
  p.rect(x + 44, y + 8, 24, 12, T.contorno);
  p.rect(x + 45, y + 9, 22, 10, T.vidrio);
}

export function bancoDeTrabajo(p: Pincel, x0: number, x1: number, y: number, piso = 180): void {
  const w = x1 - x0;
  p.rect(x0 + 6, y + 16, 8, piso - y - 16, T.maderaOscura);
  p.rect(x1 - 14, y + 16, 8, piso - y - 16, T.maderaOscura);
  p.rect(x0 + 6, piso - 20, w - 12, 3, T.maderaOscura);
  p.caja(x0, y, w, 8, T.maderaClara, '#b8784a', T.madera);
  p.rect(x0 + 4, y + 8, w - 8, 9, T.madera);
  p.rect(x0 + 4, y + 16, w - 8, 1, T.contorno);
  for (let cx = x0 + 10; cx + 56 < x1; cx += 66) {
    p.rect(cx, y + 9, 56, 7, T.maderaOscura);
    p.rect(cx + 24, y + 11, 8, 2, T.laton);
  }
}

/** El cable del suelo, de la consola al televisor: el de los dos tropiezos. */
export function cableDelSuelo(p: Pincel): void {
  const puntos: [number, number][] = [
    [238, 128],
    [232, 132],
    [228, 150],
    [226, 186],
    [200, 191],
    [150, 189],
    [110, 192],
    [72, 190],
    [62, 184],
    [60, 176],
  ];
  for (let i = 0; i < puntos.length - 1; i++) {
    const [a, b] = [puntos[i], puntos[i + 1]];
    p.linea(a[0], a[1] + 1, b[0], b[1] + 1, T.contorno);
    p.linea(a[0], a[1], b[0], b[1], '#3a3a3a');
  }
}

export function inset(p: Pincel, x: number, y: number, w: number, h: number): void {
  // Vista ampliada de la placa, en un marco de latón.
  p.caja(x, y, w, h, T.laton, T.latonClaro, T.latonOscuro);
  p.rect(x + 3, y + 3, w - 6, h - 6, T.contorno);
  p.rect(x + 4, y + 4, w - 8, h - 8, T.placa);
  for (let i = 0; i < 7; i++) p.rect(x + 6, y + 8 + i * 8, w - 12, 1, T.placaClara);
  p.caja(x + 10, y + 10, 18, 10, T.chip);
  p.caja(x + w - 30, y + 12, 20, 12, T.chip);
  p.caja(x + 12, y + h - 22, 14, 10, T.chip);
  // El zócalo vacío, en el centro.
  const zx = x + w / 2 - 14;
  const zy = y + h / 2 - 9;
  p.caja(zx, zy, 28, 18, T.placaClara, undefined, undefined, T.laton);
  p.rect(zx + 3, zy + 3, 22, 12, T.contorno);
  for (let i = 0; i < 8; i++) {
    p.px(zx + 4 + i * 3, zy + 4, T.latonClaro);
    p.px(zx + 4 + i * 3, zy + 13, T.latonClaro);
  }
}

export function dibujarBanco(p: Pincel, e: EstadoBanco): void {
  pared(p);
  tuberia(p);
  engranajes(p, 20, 34);
  clavosCuerda(p);
  tablero(p, e.foco);
  lampara(p, 300, 128);
  piso(p);
  // Soporte del televisor.
  p.caja(20, 122, 72, 10, T.madera, T.maderaClara, T.maderaOscura);
  p.rect(26, 132, 6, 48, T.maderaOscura);
  p.rect(80, 132, 6, 48, T.maderaOscura);
  televisor(p, 16, 66);
  bancoDeTrabajo(p, 140, 384, 128);
  instrumentosApagados(p, 306, 100);
  ejw8(p, 236, 112, e.tapa);
  if (e.tela) tela(p, 236, 106);
  cableDelSuelo(p);
  if (e.placa) inset(p, 276, 34, 100, 66);
}

/**
 * La primera mesa: el fondo y los cuerpos de los instrumentos. Lo que se
 * mueve o se usa (la pantalla de fósforo, las perillas, la barrita) lo pone
 * el HTML encima. Coordenadas en píxeles del taller (×4 en el escenario):
 * osciloscopio 50–222 (pantalla 57–215 × 37–129), generador 226–300, televisor y parlante 304–384.
 */
export function dibujarMesa(p: Pincel, { generador = true, oscApagado = false, analizador = false } = {}): void {
  pared(p);
  tuberia(p);
  clavosCuerda(p);
  piso(p);
  bancoDeTrabajo(p, 44, 384, 150);

  // Osciloscopio grande: marco de latón remachado; la pantalla la pone el HTML.
  p.caja(50, 30, 172, 120, T.laton, T.latonClaro, T.latonOscuro);
  p.caja(53, 33, 166, 114, T.latonOscuro, T.laton);
  for (let x = 57; x < 218; x += 12) {
    p.px(x, 35, T.latonClaro);
    p.px(x, 144, T.latonClaro);
  }
  p.rect(57, 37, 158, 92, T.contorno);
  if (analizador) {
    // El analizador comparte el marco (M0-E10): una barra de latón entre las dos pantallas.
    p.rect(55, 81, 162, 4, T.laton);
    p.rect(55, 81, 162, 1, T.latonClaro);
    p.rect(55, 84, 162, 1, T.latonOscuro);
  }
  if (oscApagado) {
    // Vidrio apagado, recién limpio (M0-E04).
    p.rect(58, 38, 156, 90, T.vidrio);
    p.linea(64, 52, 84, 42, T.vidrioBrillo);
    p.linea(64, 58, 96, 42, T.vidrioBrillo);
    p.linea(66, 64, 74, 60, T.vidrioBrillo);
    p.caja(198, 132, 14, 8, T.laton, T.latonClaro, T.latonOscuro); // el interruptor
    p.rect(203, 134, 4, 4, T.contorno);
  }

  if (generador) {
    // Generador: caja de madera con frente de latón.
    p.caja(226, 96, 74, 54, T.madera, T.maderaClara, T.maderaOscura);
    p.caja(229, 99, 68, 48, T.laton, T.latonClaro, T.latonOscuro);
    p.linea(226, 140, 216, 148, T.contorno); // cable al osciloscopio
  }

  // La pizarra, encima del generador: ahí se escribe la fórmula en vivo
  // (diseno.md, «Dónde vive la fórmula cuando crece»). La tiza la pone el HTML.
  p.caja(224, 30, 79, 66, T.madera, T.maderaClara, T.maderaOscura);
  p.rect(227, 33, 73, 58, T.contorno);
  p.rect(228, 34, 71, 56, '#1f2b26');
  p.trama(228, 34, 71, 56, '#25332d');
  p.caja(226, 94, 75, 4, T.maderaClara, '#b8784a', T.madera); // la repisa de la tiza
  p.rect(234, 92, 6, 2, T.papel);
  p.rect(290, 92, 4, 2, '#e8c8c8');
  p.px(263, 31, T.laton); // el clavo

  // Televisor de pruebas: arriba, el panel de avisos; abajo, el del parlante.
  p.caja(304, 28, 80, 122, T.madera, T.maderaClara, T.maderaOscura);
  p.caja(308, 32, 72, 36, T.latonOscuro, T.laton);
  p.caja(308, 71, 72, 75, T.latonOscuro, T.laton);
}

/**
 * La segunda mesa (M1): el fasorscopio en su marco de latón (la pantalla
 * redonda arriba y la tira debajo las pone el HTML), el tablero con la
 * pizarra y el frente de perillas, y el televisor de pruebas con el
 * analizador arriba y el parlante abajo, como en la primera mesa.
 * Pantalla en píxeles 58–158 × 17–117; tira, 58–158 × 120–146.
 */
export function dibujarSegundaMesa(p: Pincel): void {
  pared(p);
  tuberia(p);
  piso(p);
  bancoDeTrabajo(p, 44, 384, 150);

  // El fasorscopio: marco de latón remachado.
  p.caja(52, 12, 112, 138, T.laton, T.latonClaro, T.latonOscuro);
  p.caja(55, 15, 106, 132, T.latonOscuro, T.laton);
  for (let y = 18; y < 146; y += 12) {
    p.px(54, y, T.latonClaro);
    p.px(161, y, T.latonClaro);
  }
  p.rect(57, 16, 102, 102, T.contorno);
  p.rect(57, 119, 102, 28, T.contorno);

  // El tablero: madera, con la pizarra arriba y el frente de latón de las perillas.
  p.caja(166, 12, 134, 138, T.madera, T.maderaClara, T.maderaOscura);
  p.rect(170, 17, 126, 42, T.contorno);
  p.rect(171, 18, 124, 40, '#1f2b26');
  p.trama(171, 18, 124, 40, '#25332d');
  p.caja(170, 62, 126, 84, T.laton, T.latonClaro, T.latonOscuro);

  // Televisor de pruebas: arriba, el analizador; abajo, el parlante.
  p.caja(304, 28, 80, 122, T.madera, T.maderaClara, T.maderaOscura);
  p.caja(308, 32, 72, 36, T.latonOscuro, T.laton);
  p.caja(308, 71, 72, 75, T.latonOscuro, T.laton);
}

/**
 * La tercera mesa (M2): el mezclador de armónicos en su marco de latón (arriba
 * la pantalla de la suma; abajo, las barras de los coeficientes), el tablero
 * con la pizarra y las perillas, y el televisor de pruebas con el medidor de
 * potencia arriba y el parlante abajo.
 * Pantalla en píxeles 55–185 × 17–85; barras, 55–185 × 88–146.
 */
export function dibujarTerceraMesa(p: Pincel): void {
  pared(p);
  tuberia(p);
  piso(p);
  bancoDeTrabajo(p, 44, 384, 150);

  p.caja(50, 12, 140, 138, T.laton, T.latonClaro, T.latonOscuro);
  p.caja(53, 15, 134, 132, T.latonOscuro, T.laton);
  for (let x = 56; x < 186; x += 12) {
    p.px(x, 14, T.latonClaro);
    p.px(x, 147, T.latonClaro);
  }
  p.rect(55, 17, 130, 68, T.contorno);
  p.rect(55, 85, 130, 3, T.laton);
  p.rect(55, 85, 130, 1, T.latonClaro);
  p.rect(55, 88, 130, 58, T.contorno);

  p.caja(194, 12, 106, 138, T.madera, T.maderaClara, T.maderaOscura);
  p.rect(198, 17, 98, 43, T.contorno);
  p.rect(199, 18, 96, 41, '#1f2b26');
  p.trama(199, 18, 96, 41, '#25332d');
  p.caja(198, 63, 98, 83, T.laton, T.latonClaro, T.latonOscuro);

  p.caja(304, 28, 80, 122, T.madera, T.maderaClara, T.maderaOscura);
  p.caja(308, 32, 72, 36, T.latonOscuro, T.laton);
  p.caja(308, 71, 72, 75, T.latonOscuro, T.laton);
}

/**
 * La cuarta mesa (M3): la mesa de la DFT, con una pantalla grande en su marco
 * (las vistas las pone el HTML: arriba el tiempo y abajo la frecuencia, o el
 * espectrograma entero), un tablero angosto de perillas y el televisor de
 * pruebas con una pizarra arriba y el parlante abajo.
 * Pantalla en píxeles 39–233 × 22–145.
 */
export function dibujarCuartaMesa(p: Pincel): void {
  pared(p);
  tuberia(p);
  piso(p);
  bancoDeTrabajo(p, 44, 384, 150);

  // El marco llega hasta el hombro de Stereo, para dejarle sitio al tablero.
  p.caja(34, 12, 204, 138, T.laton, T.latonClaro, T.latonOscuro);
  p.caja(37, 15, 198, 132, T.latonOscuro, T.laton);
  for (let x = 40; x < 234; x += 12) p.px(x, 147, T.latonClaro);
  p.rect(39, 22, 194, 123, T.contorno);

  p.caja(240, 12, 64, 138, T.madera, T.maderaClara, T.maderaOscura);
  p.caja(242, 15, 60, 132, T.laton, T.latonClaro, T.latonOscuro);

  p.caja(306, 28, 78, 122, T.madera, T.maderaClara, T.maderaOscura);
  p.rect(309, 31, 72, 38, T.contorno);
  p.rect(310, 32, 70, 36, '#1f2b26');
  p.trama(310, 32, 70, 36, '#25332d');
  p.caja(310, 72, 70, 74, T.latonOscuro, T.laton);
}

export interface EstadoDft {
  modo: 'pulso' | 'bins' | 'espectrograma';
  /** El pulso: ancho τ y posición t₀ en ms; periodo como múltiplo de τ (Infinity: un pulso solo). */
  pulso: { razon: number; tau: number; t0: number; fase: boolean };
  /** Los bins: tono f (y un segundo f2), N y la ventana. f_s fija. */
  bins: { f: number; N: number; segundo: boolean; f2: number; hann: boolean };
  /** El espectrograma: fuente, tamaño de la ventana, tono del generador y eje. */
  espectro: { fuente: 'cancion' | 'generador' | 'microfono'; N: number; f: number; log: boolean };
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

export interface EstadoFiltros {
  tipo: 'pasa-bajas' | 'pasa-altas' | 'pasa-banda' | 'ecualizador';
  /** Corte (o centro de la banda), en Hz. */
  fc: number;
  orden: number;
  /** Ancho del pasa banda, en octavas. */
  octavas: number;
  ideal: boolean;
  /** Las cinco bandas del ecualizador, en dB. */
  eq: number[];
  fuente: 'cancion' | 'ruido';
  /** Sin filtro: para comparar. */
  puente: boolean;
  /** La convolución animada en el panel del pulso. */
  convolucion: boolean;
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

export interface EstadoMuestreo {
  fuente: 'tono' | 'cuadrada' | 'cancion';
  /** La frecuencia de muestreo, en Hz. */
  fs: number;
  /** El tono de prueba (o la fundamental de la cuadrada), en Hz. */
  f: number;
  antialias: boolean;
  reconstruccion: 'escalones' | 'filtro';
  /** Sin muestrear: para comparar. */
  puente: boolean;
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

export interface EstadoCuantizador {
  fuente: 'tono' | 'cancion';
  /** Bits por muestra, de 1 a 16. */
  bits: number;
  /** El nivel de la señal respecto de la escala completa, en dB (0 a −40). */
  nivel: number;
  tipo: 'uniforme' | 'ley-mu';
  /** El tono de prueba, en Hz. */
  f: number;
  /** Escuchar solo el error. */
  soloError: boolean;
  /** Sin cuantizar: para comparar. */
  puente: boolean;
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

export interface EstadoDelta {
  fuente: 'tono' | 'golpe' | 'cancion' | 'voz';
  /** El escalón E (la escala completa es 1). */
  E: number;
  /** La tasa de muestreo del modulador, en Hz. */
  fs: number;
  /** El tono de prueba, en Hz. */
  f: number;
  /** Sin modular: para comparar. */
  puente: boolean;
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

export interface EstadoLineal {
  codigo: 'on-off' | 'polar' | 'bipolar' | 'manchester';
  /** RZ: el pulso dura medio bit. Manchester no lo usa. */
  rz: boolean;
  /** La tasa de bits, en bits por segundo (audible). */
  tasa: number;
  secuencia: 'partitura' | 'mano' | 'azar';
  /** Los 32 bits escritos a mano. */
  mano: number[];
  /** Un error inyectado en el canal, en el bit 10 de lo que se ve. */
  error: boolean;
  /** Desde qué bit se ve la secuencia. */
  desde: number;
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

export type FormaMezclador = 'cuadrada' | 'triangular' | 'sierra' | 'pulso' | 'libre';

export interface EstadoMezclador {
  forma: FormaMezclador;
  /** Cuántos armónicos suma (1 a 32). */
  N: number;
  /** Ciclo de trabajo del pulso, de 0 a 1. */
  ciclo: number;
  /** La nota base, en Hz. */
  f0: number;
  /** Los coeficientes en la forma libre: Cₙ y θₙ (radianes), de n = 0 a 32. */
  libres: { C: number; theta: number }[];
  /** Los armónicos apagados uno por uno. */
  apagados: number[];
  quitarPares: boolean;
  verArmonicos: boolean;
  /** El armónico cuyas perillas están a la vista. */
  elegido: number;
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

/** Un fasor del fasorscopio: largo A, giro f (vueltas por segundo), fase en grados y sentido. */
export interface FasorMesa {
  encendido: boolean;
  f: number;
  A: number;
  fase: number;
  /** Gira con las agujas del reloj: e^{−jωt}. */
  horario: boolean;
}

export interface EstadoFasorscopio {
  fasores: FasorMesa[];
  /** El fasor cuyas perillas están a la vista. */
  elegido: number;
  /** Cada fasor como su par conjugado: dos flechas de la mitad de largo. */
  conjugado: boolean;
  /** Las flechas una tras otra, y la flecha suma del centro a la última punta. */
  suma: boolean;
  /** La lamparita lateral: la sombra en el eje imaginario. */
  lateral: boolean;
  /** El caracol: la cámara lenta. */
  lenta: boolean;
  /** El analizador en modo bilateral (dos caras). */
  bilateral: boolean;
  controles: Record<string, number>;
  pedido?: string | null;
  libre?: boolean;
}

/**
 * Junto al televisor de pruebas (M0-E02): el televisor grande, con su pantalla
 * apagada y, a la derecha, el hueco del panel del parlante (lo pone el HTML).
 * Panel en píxeles 186–286 × 44–158 (×4 en el escenario).
 */
export function dibujarTelevisorCerca(p: Pincel): void {
  pared(p);
  tuberia(p);
  engranajes(p, 18, 36);
  clavosCuerda(p);
  piso(p);
  // Mueble del televisor.
  p.caja(52, 162, 252, 10, T.madera, T.maderaClara, T.maderaOscura);
  p.rect(62, 172, 10, 8, T.maderaOscura);
  p.rect(284, 172, 10, 8, T.maderaOscura);
  // Caja del televisor.
  p.caja(40, 34, 264, 130, T.madera, T.maderaClara, T.maderaOscura);
  p.caja(44, 38, 256, 122, '#5e3820', T.madera);
  // Pantalla apagada, con su brillo.
  p.rect(50, 44, 130, 108, T.contorno);
  p.rect(52, 46, 126, 104, T.vidrio);
  p.linea(58, 58, 74, 50, T.vidrioBrillo);
  p.linea(58, 64, 86, 50, T.vidrioBrillo);
  p.linea(60, 70, 66, 67, T.vidrioBrillo);
  // Rejilla del parlante, bajo la pantalla del panel.
  p.caja(184, 42, 112, 118, T.latonOscuro, T.laton);
  // Patas y un cable que baja.
  p.linea(296, 150, 316, 186, T.contorno);
}

export interface EstadoMesas {
  /** Momento (ms) en que empezaron a iluminarse, una por una (M0-E03-05). */
  iluminadas: number | null;
  /** La etiqueta de los atajos, pegada en el borde de la primera mesa (M0-E03-26). */
  atajos: boolean;
}

/** Geometría de la fila: cada mesa se achica hacia el fondo. */
export function mesasDeLaFila(): { x: number; arriba: number; suelo: number; ancho: number; escala: number }[] {
  const mesas = [{ x: 24, arriba: 132, suelo: 180, ancho: 84, escala: 1 }];
  let x = 160;
  for (let k = 1; k <= 8; k++) {
    // Hacia el fondo, cada mesa es más pequeña y apoya más arriba: la del
    // fondo, la de los cables enredados, cabe en cuadro antes de la bajante.
    const escala = 1 - k * 0.075;
    const ancho = Math.round(36 * escala);
    const suelo = Math.round(180 - (1 - escala) * 55);
    mesas.push({ x, arriba: Math.round(suelo - 40 * escala), suelo, ancho, escala });
    x += ancho + Math.round(5 * escala);
  }
  return mesas;
}

const TELAS = ['#7d6e52', '#6a5a7a', '#5a6e52', '#8a5a4a', '#6e6e5a', '#5a5e7a'];

/** La fila de mesas del taller (M0-E03). */
export function dibujarFilaDeMesas(p: Pincel, t: number, e: EstadoMesas): void {
  pared(p);
  tuberia(p);
  engranajes(p, 18, 36);
  clavosCuerda(p);
  piso(p);
  lampara(p, 64, 132);
  const mesas = mesasDeLaFila();
  // De la del fondo a la primera, para que las cercanas tapen a las lejanas.
  for (let k = mesas.length - 1; k >= 0; k--) {
    const m = mesas[k];
    const grueso = Math.max(3, Math.round(6 * m.escala));
    const pata = Math.max(3, Math.round(6 * m.escala));
    // Patas y tablero.
    p.rect(m.x + 3, m.arriba + grueso, pata, m.suelo - m.arriba - grueso, T.maderaOscura);
    p.rect(m.x + m.ancho - 3 - pata, m.arriba + grueso, pata, m.suelo - m.arriba - grueso, T.maderaOscura);
    p.caja(m.x, m.arriba, m.ancho, grueso + 2, T.maderaClara, '#b8784a', T.madera);
    const sobre = m.arriba; // lo que va encima apoya aquí
    if (k === 0) {
      // La primera: el osciloscopio y el analizador.
      p.caja(m.x + 6, sobre - 26, 40, 26, T.laton, T.latonClaro, T.latonOscuro);
      p.rect(m.x + 10, sobre - 22, 26, 16, T.contorno);
      p.rect(m.x + 11, sobre - 21, 24, 14, T.vidrio);
      p.caja(m.x + 50, sobre - 20, 30, 20, T.cobre, '#d77a48', T.cobreOscuro);
      p.rect(m.x + 54, sobre - 16, 22, 10, T.vidrio);
    } else if (k === 1) {
      // La segunda: una pantalla redonda, apagada, con su cruz.
      const r = Math.max(5, Math.round(12 * m.escala));
      const cx = m.x + Math.round(m.ancho / 2);
      const cy = sobre - r - 3;
      p.disco(cx, cy, r + 2, T.contorno);
      p.disco(cx, cy, r + 1, T.laton);
      p.disco(cx, cy, r - 1, T.vidrio);
      p.rect(cx - r + 2, cy, 2 * r - 3, 1, T.vidrioBrillo);
      p.rect(cx, cy - r + 2, 1, 2 * r - 3, T.vidrioBrillo);
    } else if (k < 8) {
      // Las del medio: tapadas con una tela.
      const alto = Math.round(22 * m.escala);
      for (let j = 0; j < alto; j++) {
        const media = Math.min(m.ancho / 2 - 1, Math.round(m.ancho * 0.22 + j * 0.9));
        const cx = m.x + Math.round(m.ancho / 2);
        p.rect(cx - media - 1, sobre - alto + j, media * 2 + 2, 1, T.contorno);
        p.rect(cx - media, sobre - alto + j, media * 2, 1, TELAS[k % TELAS.length]);
      }
    } else {
      // La del fondo: los cables enredados.
      const colores = [T.sello, '#3a6ea8', T.laton, '#3a3a3a', '#5a9a4a'];
      for (let c = 0; c < 9; c++) {
        let x0 = m.x + 4 + ((c * 7) % (m.ancho - 8));
        let y0 = sobre - 2;
        for (let s = 0; s < 6; s++) {
          const x1 = m.x + 3 + Math.floor(veta(c, s) * (m.ancho - 6));
          const y1 = sobre - 2 - Math.floor(veta(s, c + 3) * 18);
          p.linea(x0, y0, x1, y1, colores[c % colores.length]);
          x0 = x1;
          y0 = y1;
        }
      }
    }
    // Se iluminan una por una, de la primera a la última (M0-E03-05).
    if (e.iluminadas !== null) {
      const desde = t - e.iluminadas - k * 260;
      if (desde > 0 && desde < 2600) {
        p.ctx.save();
        p.ctx.globalAlpha = desde < 300 ? desde / 300 : Math.max(0, 1 - (desde - 1800) / 800);
        const arriba = k === 0 ? sobre - 30 : sobre - Math.round(32 * m.escala);
        p.rect(m.x - 2, arriba, m.ancho + 4, 1, T.ambarClaro);
        p.rect(m.x - 2, m.suelo, m.ancho + 4, 1, T.ambarClaro);
        p.rect(m.x - 2, arriba, 1, m.suelo - arriba, T.ambarClaro);
        p.rect(m.x + m.ancho + 1, arriba, 1, m.suelo - arriba, T.ambarClaro);
        p.ctx.globalAlpha *= 0.25;
        p.trama(m.x, arriba + 1, m.ancho, m.suelo - arriba - 1, T.ambar, k);
        p.ctx.restore();
      }
    }
  }
}

/** La primera mesa en marcha (M0-E05): lo que el guion enciende y muestra, y el valor de cada control. */
export interface EstadoOsciloscopio {
  osc: boolean;
  formula: boolean;
  verPeriodo: boolean;
  marcaPeriodo: boolean;
  hoja: 'nada' | 'colgada';
  controles: Record<string, number>;
  /** En el taller libre: sin la etiqueta de atajos de las escenas. */
  libre?: boolean;
  /** La perilla de la fase, destapada (M0-E06-05): la fórmula gana «+ φ». */
  faseDestapada?: boolean;
  /** La línea del instante cero (M0-E06-09). */
  lineaCero?: boolean;
  /** La sombra gris de referencia: la onda tal como estaba (M0-E06-10). */
  sombra?: { f: number; A: number; fase: number } | null;
  /** M0-E07: la media de la onda en cero, con las dos mitades sombreadas. */
  mediaCero?: boolean;
  /** M0-E07: la onda al cuadrado, debajo de la onda y alineada en el tiempo. */
  cuadrado?: boolean;
  /** M0-E07: la franja plana de la media de |x(t)|², a la mitad del techo. */
  mediaCuadrado?: boolean;
  /** M0-E07: las líneas de la fórmula que se han ido mostrando. */
  formulaPotencia?: boolean;
  formulaRms?: 'oculto' | 'valor' | 'completo' | null;
  formulaDb?: boolean;
  /** M0-E07: la línea del valor RMS en la onda de arriba. */
  lineaRms?: boolean;
  /** M0-E07: la potencia de la rayita de referencia, P₂ en la fórmula de los dB. */
  pRef?: number | null;
  /** La pizarra tapada con el trapito durante la comparación A/B (M0-E08-32). */
  pizarraTapada?: boolean;
  /** Lo que el motor pide ahora (un ancla), para que la gráfica muestre su marcador. */
  pedido?: string | null;
  /** M0-E09: la plaquita del pip enchufada; el osciloscopio va de −1 a +1 s. */
  pip?: boolean;
  /** M0-E09: la lupa que amplía el principio y el final del pip. */
  lupa?: boolean;
  /** M0-E09: la fórmula que Stereo propone, en gris, hasta que se aplica. */
  propuesta?: { mover: number; apretar: number; vuelta: boolean } | null;
  /** M0-E09: la raya que marcó el estudiante, que se queda en la pantalla. */
  marcaInstante?: boolean;
  /** M0-E10: el analizador comparte el marco con el osciloscopio (arriba uno, abajo el otro). */
  analizadorMesa?: boolean;
  /** M0-E10: el analizador encendido. */
  analizador?: boolean;
  /** M0-E10: el botón del barrido en el generador, y hacia dónde barre ahora. */
  barrido?: boolean;
  direccionBarrido?: 'subir' | 'bajar';
  /** M0-E10: los números de la frecuencia y el panel de avisos, tapados mientras se mide de oído. */
  numerosTapados?: boolean;
  /** M0-E10: dónde dejó de oír el estudiante, hacia los agudos y hacia los graves ({oido_agudo}, {oido_grave}). */
  oidoAgudo?: number;
  oidoGrave?: number;
  agudoVisible?: boolean;
  graveVisible?: boolean;
  /** M0-E10: la rayita de la apuesta sigue a la vista. */
  apuestaVisible?: boolean;
  /** M0-E10: la franja sombreada entre las dos marcas. */
  franja?: boolean;
  /** M0-E10-88: Stereo apuntó la franja en la hoja colgada. */
  hojaFranja?: boolean;
  /** Desde M0-E10, la perilla de la frecuencia llega más abajo y más arriba. */
  rangoAmplio?: boolean;
  /** M0-E11: el osciloscopio a un segundo por pantalla y con la altura agrandada. */
  escalaLenta?: boolean;
  /** M0-E11: el panel de avisos del televisor; completo, con los letreros apagados a la vista. */
  avisos?: boolean;
  avisosCompletos?: boolean;
  avisoParpadea?: boolean;
  /** M0-E11-92: la etiqueta «¿Y se oye?» en la esquina del osciloscopio. */
  etiqueta?: boolean;
  /** M0-E12: los botoncitos del osciloscopio, encendidos. */
  puntitos?: boolean;
  escaloncitos?: boolean;
  /** M0-E12: la pantalla congelada, con la onda que había al congelarla. */
  congelado?: { f: number; A: number } | null;
  /** M0-E12: la altura agrandada, para que se vean las siete rayitas. */
  alturaGrande?: boolean;
  /** M0-E12: las cuatro ventanitas del reto de reconocer, y lo que marcó el estudiante en cada una. */
  ventanitas?: string[] | null;
  clasificacion?: Record<string, { tiempo: 'continua' | 'discreta' | null; valores: 'analogica' | 'digital' | null }>;
  ventanitasReveladas?: boolean;
}
