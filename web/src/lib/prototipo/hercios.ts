/** Una frecuencia como se lee en el taller: «400 Hz», «16,2 kHz». */
export function hercios(fr: number): string {
  if (fr >= 1000) return `${(fr / 1000).toLocaleString('es-CO', { maximumFractionDigits: fr >= 10000 ? 1 : 2 })} kHz`;
  return `${(fr < 10 ? Math.round(fr * 10) / 10 : Math.round(fr)).toLocaleString('es-CO')} Hz`;
}
