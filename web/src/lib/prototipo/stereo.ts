/**
 * Stereo en pixel art (prototipo). Respeta los rasgos fijados por el guion
 * (diseno.md, «Stereo en pantalla»): ojos de píxeles que brillan o se apagan,
 * mejillas rosadas, rejilla en el pecho con un solo parlante y su micrófono,
 * tapita en el costado, sin orejas y con una rodilla que chirría (la de cobre).
 * Es de latón, como el taller.
 */
import { Pincel, TALLER as T } from './pixel';

export type Pose =
  | 'quieto'
  | 'saludo'
  | 'senala'
  | 'senalaIzq'
  | 'brazos'
  | 'pecho'
  | 'rascar'
  | 'dedo';

export type Ojos = 'normal' | 'brillantes' | 'apagados';

export interface AspectoStereo {
  pose: Pose;
  ojos: Ojos;
  mejillas: boolean;
  /** Habla por la rejilla del pecho: las ranuras se iluminan. */
  hablando: boolean;
  /** Tiempo en ms, para el parpadeo y la rejilla. */
  t: number;
}

/** Ancho y alto del dibujo, sin contar los brazos estirados. */
export const STEREO_ANCHO = 40;
export const STEREO_ALTO = 64;

/** Hombro → mano, relativo al cuerpo (b = borde izquierdo del torso). */
const BRAZOS: Record<Pose, { izq: [number, number]; der: [number, number] }> = {
  quieto: { izq: [-3, 40], der: [30, 40] },
  saludo: { izq: [-3, 40], der: [33, 8] },
  senala: { izq: [-3, 40], der: [41, 28] },
  senalaIzq: { izq: [-13, 28], der: [30, 40] },
  brazos: { izq: [-13, 25], der: [40, 25] },
  pecho: { izq: [-3, 40], der: [17, 31] },
  rascar: { izq: [-3, 40], der: [23, 3] },
  dedo: { izq: [-3, 40], der: [32, 13] },
};

function brazo(p: Pincel, x0: number, y0: number, x1: number, y1: number): void {
  const pasos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= pasos; i++) {
    const x = x0 + ((x1 - x0) * i) / pasos;
    const y = y0 + ((y1 - y0) * i) / pasos;
    p.rect(x - 2, y - 2, 5, 5, T.contorno);
  }
  for (let i = 0; i <= pasos; i++) {
    const x = x0 + ((x1 - x0) * i) / pasos;
    const y = y0 + ((y1 - y0) * i) / pasos;
    p.rect(x - 1, y - 1, 3, 3, T.laton);
    p.px(x - 1, y - 1, T.latonClaro);
  }
  p.disco(x1, y1, 2, T.contorno);
  p.disco(x1, y1, 1, T.latonOscuro);
  p.disco(x0, y0, 3, T.contorno);
  p.disco(x0, y0, 2, T.cobre);
}

export function dibujarStereo(p: Pincel, x: number, y: number, a: AspectoStereo): void {
  const b = x + 6;

  // Válvula en la cabeza.
  p.rect(b + 12, y, 4, 2, T.cobre);
  p.rect(b + 11, y + 2, 6, 1, T.cobreOscuro);
  p.rect(b + 13, y + 3, 2, 1, T.latonOscuro);

  // Cabeza, sin orejas.
  p.caja(b + 3, y + 4, 22, 16, T.laton, T.latonClaro, T.latonOscuro);
  for (const [rx, ry] of [
    [5, 6],
    [22, 6],
    [5, 17],
    [22, 17],
  ])
    p.px(b + rx, y + ry, T.latonClaro);

  // Visor y ojos de píxeles.
  p.rect(b + 6, y + 8, 16, 8, T.contorno);
  p.rect(b + 7, y + 9, 14, 6, '#1e1410');
  const parpadeo = a.t % 4200 < 140;
  if (parpadeo) {
    p.rect(b + 9, y + 12, 3, 1, T.ambar);
    p.rect(b + 16, y + 12, 3, 1, T.ambar);
  } else if (a.ojos === 'apagados') {
    p.rect(b + 9, y + 11, 3, 2, '#7a4a1a');
    p.rect(b + 16, y + 11, 3, 2, '#7a4a1a');
  } else {
    const c = a.ojos === 'brillantes' ? T.ambarClaro : T.ambar;
    p.rect(b + 9, y + 10, 3, 3, c);
    p.rect(b + 16, y + 10, 3, 3, c);
    if (a.ojos === 'brillantes') {
      p.px(b + 9, y + 10, '#ffffff');
      p.px(b + 16, y + 10, '#ffffff');
    }
  }
  if (a.mejillas) {
    p.rect(b + 8, y + 14, 2, 1, T.rosa);
    p.rect(b + 18, y + 14, 2, 1, T.rosa);
  }

  // Cuello y torso.
  p.rect(b + 11, y + 20, 6, 2, T.latonOscuro);
  p.caja(b + 1, y + 22, 26, 20, T.laton, T.latonClaro, T.latonOscuro);
  for (const [rx, ry] of [
    [3, 24],
    [24, 24],
    [3, 38],
    [24, 38],
  ])
    p.px(b + rx, y + ry, T.latonClaro);

  // La rejilla del pecho: un solo parlante y el micrófono.
  p.rect(b + 6, y + 24, 16, 14, T.contorno);
  p.rect(b + 7, y + 25, 14, 12, '#2a1c12');
  for (let fila = 0; fila < 6; fila++) {
    const encendida = a.hablando && Math.floor(a.t / 90 + fila * 1.7) % 3 !== 0;
    p.rect(b + 8, y + 26 + fila * 2, 12, 1, encendida ? T.ambar : T.latonOscuro);
  }
  p.px(b + 19, y + 35, T.cobre); // el micrófono

  // La tapita del costado, donde guarda el manual.
  p.rect(b + 23, y + 27, 3, 8, T.cobre);
  p.px(b + 23, y + 28, T.cobreOscuro);
  p.px(b + 23, y + 33, T.cobreOscuro);
  p.px(b + 25, y + 31, T.latonClaro);

  // Cintura, piernas y la rodilla que chirría.
  p.rect(b + 1, y + 40, 26, 1, T.latonOscuro);
  p.rect(b + 6, y + 42, 16, 2, T.latonOscuro);
  p.caja(b + 7, y + 44, 6, 15, T.laton, T.latonClaro, T.latonOscuro);
  p.caja(b + 15, y + 44, 6, 15, T.laton, T.latonClaro, T.latonOscuro);
  p.rect(b + 8, y + 50, 4, 2, T.cobre);
  p.rect(b + 16, y + 50, 4, 2, T.cobre);
  p.px(b + 9, y + 50, T.latonClaro);
  p.caja(b + 4, y + 58, 10, 5, T.latonOscuro, T.laton);
  p.caja(b + 14, y + 58, 10, 5, T.latonOscuro, T.laton);

  // Brazos, por delante del torso.
  const pose = BRAZOS[a.pose];
  brazo(p, b - 1, y + 24, b + pose.izq[0], y + pose.izq[1]);
  brazo(p, b + 28, y + 24, b + pose.der[0], y + pose.der[1]);
}
