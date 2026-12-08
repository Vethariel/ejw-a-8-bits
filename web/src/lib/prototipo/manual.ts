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
  dibujo: 'oreja' | 'pip';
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
};

/** El manual del estudiante: las páginas que ya tiene. Se lleva de mesa en mesa (M0-E08-88). */
export const manualEstudiante: { paginas: string[] } = { paginas: [] };
