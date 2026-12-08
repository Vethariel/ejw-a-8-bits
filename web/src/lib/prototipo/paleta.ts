/**
 * Paleta propia de 8 colores base. Los mismos valores están en
 * src/lib/estilos/global.css como variables CSS. Es la paleta de las pantallas de fósforo.
 */
export const PALETA = {
  fondo: '#12101f',
  panel: '#1d1a33',
  rejilla: '#3a3560',
  tenue: '#8f8ab0',
  texto: '#e8e6f5',
  alerta: '#ff8a3d',
} as const;

/** Un color por fasor y su versión apagada para el conjugado. */
export const COLORES_FASOR = [
  { vivo: '#3ee0d0', apagado: '#1f7a72' },
  { vivo: '#ff5ca8', apagado: '#8a3060' },
  { vivo: '#ffd23f', apagado: '#8a7124' },
  { vivo: '#7be35a', apagado: '#437a33' },
] as const;
