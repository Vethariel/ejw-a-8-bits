/** Nota MIDI del La4 de afinación, 440 Hz. */
export const LA4 = 69;

const NOMBRES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];

/** Afinación temperada: f = 440 · 2^{(m − 69)/12} Hz. */
export function frecuenciaDeNota(midi: number): number {
  return 440 * 2 ** ((midi - LA4) / 12);
}

/** Nombre en notación latina con octava científica: 60 → "Do4", 69 → "La4". */
export function nombreDeNota(midi: number): string {
  const clase = ((midi % 12) + 12) % 12;
  const octava = Math.floor(midi / 12) - 1;
  return `${NOMBRES[clase]}${octava}`;
}
