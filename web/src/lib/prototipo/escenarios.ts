/**
 * Los lugares del taller del prototipo y qué escena ocurre en cada uno.
 */
import type { Escenario } from './escenario';
import TelevisorInstrumentos from './TelevisorInstrumentos.svelte';
import { dibujarBanco, dibujarTelevisorCerca, type EstadoBanco } from './taller';

/** El banco de trabajo, con la EJW-8 bajo su tela (M0-E01). */
export const BANCO: Escenario<EstadoBanco & Record<string, unknown>> = {
  stereo: { x: 100, y: 117 },
  estadoInicial: () => ({ tela: true, tapa: false, placa: false, foco: null }),
  dibujar: (p, _t, e) => dibujarBanco(p, e),
  anclas: {
    tela: { x: 944, y: 424, w: 240, h: 88 },
    'placa.zocalo': { x: 1248, y: 232, w: 112, h: 72, lado: 'abajo' },
  },
  cosas: [
    { nombre: 'Stereo, el robot del taller', x: 400, y: 468, w: 170, h: 252 },
    { nombre: 'El televisor de pruebas y su parlante', x: 64, y: 264, w: 320, h: 224 },
    { nombre: 'La nota de la fábrica', x: 672, y: 128, w: 160, h: 184 },
    { nombre: 'Una foto descolorida de la consola anterior', x: 864, y: 152, w: 152, h: 128 },
    { nombre: 'La EJW-8, la consola nueva', x: 944, y: 424, w: 240, h: 88 },
    { nombre: 'El osciloscopio y el analizador, apagados', x: 1224, y: 400, w: 288, h: 112 },
    { nombre: 'El cable del suelo (cuidado: ya hizo tropezar a Stereo)', x: 240, y: 700, w: 340, h: 70 },
  ],
  efecto(nombre, e) {
    if (nombre === 'quitar-tela') e.tela = false;
    else if (nombre === 'abrir-tapa') e.tapa = true;
  },
  mostrar(que, e) {
    e.placa = que === 'placa';
    e.foco = que === 'tablero' || que === 'foto' ? que : null;
  },
  marca(e) {
    e.foco = null;
  },
};

/** Junto al televisor de pruebas, con el panel del parlante (M0-E02). */
export const TELEVISOR: Escenario = {
  stereo: { x: 318, y: 117 },
  estadoInicial: () => ({}),
  dibujar: (p) => dibujarTelevisorCerca(p),
  cosas: [
    { nombre: 'El televisor de pruebas', x: 168, y: 140, w: 560, h: 500 },
    { nombre: 'El parlante del televisor: todo lo del taller suena por aquí', x: 736, y: 168, w: 448, h: 472 },
    { nombre: 'Stereo, el robot del taller', x: 1272, y: 468, w: 160, h: 252 },
  ],
  instrumentos: TelevisorInstrumentos,
};

/** Dónde ocurre cada escena del prototipo, en orden. */
export const ESCENAS: { id: string; titulo: string; escenario: Escenario }[] = [
  { id: 'M0-E01', titulo: 'La consola muda', escenario: BANCO as unknown as Escenario },
  { id: 'M0-E02', titulo: 'El parlante de pruebas', escenario: TELEVISOR },
];
