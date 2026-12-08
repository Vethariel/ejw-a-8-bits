/**
 * Las páginas del manual de Stereo (narrativa.md, «El manual de Stereo»):
 * cada una trae una idea, su fórmula, un dibujo y dónde seguir leyendo. La
 * cita de Lathi va impresa en la página, nunca en el diálogo.
 */
export interface PaginaManual {
  id: string;
  titulo: string;
  /** La fórmula, en TeX. */
  formula: string;
  /** La idea, en frases cortas; la primera es la cuenta que se anota. */
  ideas: string[];
  dibujo: 'oreja' | 'pip' | 'franja' | 'ventanitas' | 'latas';
  /** La nota a mano en el margen de la copia de Stereo (M0-E11-51). */
  nota?: string;
  cita: string;
}

export const PAGINAS: Record<string, PaginaManual> = {
  decibelios: {
    id: 'decibelios',
    titulo: 'Decibelios y percepción del volumen',
    formula: '\\text{dB} = 10\\log_{10}\\!\\left(\\frac{P_1}{P_2}\\right)',
    ideas: [
      'Amplitud ×2 → potencia ×4 → unos +6 dB.',
      'El oído compara proporciones, no diferencias.',
      'Para oír el doble de fuerte: más o menos +10 dB, unas diez veces la potencia.',
    ],
    dibujo: 'oreja',
    cita: 'Lathi, sec. 2.1 (ec. 2.4)',
  },
  // M0-E09-83: los tres juguetes de la plaquita del pip.
  transformaciones: {
    id: 'transformaciones',
    titulo: 'Mover, apretar y dar vuelta',
    formula: 'x(t - t_0) \\qquad x(at) \\qquad x(-t)',
    ideas: [
      'Mover: x(t − t₀) llega t₀ más tarde y suena igual.',
      'Apretar (a > 1): dura menos y suena más agudo. Estirar (a < 1): dura más y suena más grave.',
      'Dar vuelta: x(−t) queda en espejo al otro lado del cero y suena al revés.',
    ],
    dibujo: 'pip',
    cita: 'Lathi, sec. 2.3',
  },
  // M0-E11-48: la segunda equivocación de Stereo.
  'limites-oido': {
    id: 'limites-oido',
    titulo: 'Límites del oído',
    formula: '20\\,\\text{Hz} \\lesssim f \\lesssim 20\\,\\text{kHz}',
    ideas: [
      'La pantalla y el medidor muestran lo que recibe el parlante, no lo que oye el oído.',
      'Por debajo de unos 20 Hz, demasiado grave: el oído no lo oye como sonido.',
      'Por encima de unos 20 kHz, demasiado agudo.',
      'Los bordes cambian con cada persona, la edad y el volumen.',
    ],
    dibujo: 'franja',
    nota: 'Stereo: el de 5 Hz no se oye. Ya lo probaste.',
    cita: 'Lathi, sec. 1.4.1 y cap. 3 (introducción)',
  },
  // M0-E12-50: las cuatro ventanitas, con su cuándo y su cuánto.
  'continua-discreta': {
    id: 'continua-discreta',
    titulo: 'Continua, discreta, analógica, digital',
    formula: '\\text{cuándo: continua / discreta} \\qquad \\text{cuánto: analógica / digital}',
    ideas: [
      'El cuándo y el cuánto se preguntan por separado.',
      'Continua: existe en todo instante. Discreta: solo en instantes separados.',
      'Analógica: puede tomar cualquier valor. Digital: solo unos pocos valores permitidos.',
      'Tener huecos en el tiempo no la hace digital.',
    ],
    dibujo: 'ventanitas',
    cita: 'Lathi, sec. 2.2.1 y 2.2.2',
  },
  // M0-E14-48: el teléfono de latas, con sus cinco partes y sus dos peligros.
  viaje: {
    id: 'viaje',
    titulo: 'El viaje de una señal',
    formula: '\\text{fuente} \\to \\text{transmisor} \\to \\text{canal} \\to \\text{receptor} \\to \\text{destino}',
    ideas: [
      'El transmisor convierte el mensaje en señal; el receptor la vuelve mensaje.',
      'Distorsión: la señal cambia de forma por el camino.',
      'Ruido: se le suma algo ajeno, casi siempre al azar.',
    ],
    dibujo: 'latas',
    cita: 'Lathi, sec. 1.1 y 1.2',
  },
};

/** El manual del estudiante: las páginas que ya tiene. Se lleva de mesa en mesa (M0-E08-88). */
export const manualEstudiante: { paginas: string[] } = { paginas: [] };
