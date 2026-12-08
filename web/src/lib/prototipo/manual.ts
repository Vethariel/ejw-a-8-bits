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
  dibujo: 'oreja';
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
};

/** El manual del estudiante: las páginas que ya tiene. Se lleva de mesa en mesa (M0-E08-88). */
export const manualEstudiante: { paginas: string[] } = { paginas: [] };
