/**
 * Rango audible de referencia para oyentes jóvenes (18 a 25 años),
 * según ISO 226 y Suzuki y Takeshima (2004). Ver propuesta/referencias.md.
 */
export const F_MIN_AUDIBLE = 20;
export const F_MAX_AUDIBLE = 20_000;

export type Audibilidad =
  | { audible: true }
  | { audible: false; motivo: 'infrasonido' | 'ultrasonido' | 'nyquist'; explicacion: string };

/**
 * Declara si una componente de frecuencia f se puede oír al reproducirla
 * con frecuencia de muestreo fs. La aplicación sigue mostrando sus gráficas
 * aunque no sea audible.
 */
export function audibilidadDeFrecuencia(f: number, fs: number): Audibilidad {
  const fAbs = Math.abs(f);
  if (fAbs > fs / 2) {
    return {
      audible: false,
      motivo: 'nyquist',
      explicacion: `${fAbs.toFixed(0)} Hz supera la mitad de la frecuencia de muestreo (${(fs / 2).toFixed(0)} Hz): se oirá plegada en otra frecuencia.`,
    };
  }
  if (fAbs < F_MIN_AUDIBLE) {
    return {
      audible: false,
      motivo: 'infrasonido',
      explicacion: `${fAbs.toFixed(1)} Hz está por debajo de ${F_MIN_AUDIBLE} Hz: es infrasonido y no se percibe como tono.`,
    };
  }
  if (fAbs > F_MAX_AUDIBLE) {
    return {
      audible: false,
      motivo: 'ultrasonido',
      explicacion: `${fAbs.toFixed(0)} Hz está por encima de ${F_MAX_AUDIBLE} Hz: es ultrasonido para casi cualquier oyente.`,
    };
  }
  return { audible: true };
}
