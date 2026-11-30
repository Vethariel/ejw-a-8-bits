import type { Component } from 'svelte';

export interface Modulo {
  id: string;
  numero: number;
  titulo: string;
  resumen: string;
  /** Experimento sonoro, como aparece en la tabla de la propuesta. */
  experimento: string;
  estado: 'listo' | 'borrador' | 'proximamente';
  /** Para los módulos en construcción: qué se planea. */
  plan?: { recuerda: string; retos: string };
}

/**
 * Los módulos del curso, en orden. La lección de cada uno vive en
 * `src/lib/lecciones/<id>/Leccion.svelte`; si no existe, se muestra el plan.
 */
export const MODULOS: Modulo[] = [
  {
    id: 'fasores',
    numero: 1,
    titulo: 'Complejos y fasores',
    resumen: 'Una nota pura es un vector que gira. Sumar vectores que giran es sumar notas.',
    experimento: 'Un fasor giratorio cuya frecuencia es una nota; sumar fasores forma acordes',
    estado: 'borrador',
  },
  {
    id: 'series-de-fourier',
    numero: 2,
    titulo: 'Series de Fourier',
    resumen: 'El timbre de un instrumento son los coeficientes de su serie de Fourier.',
    experimento: 'Construir timbres (cuadrada, triangular, sierra) armónico por armónico',
    estado: 'proximamente',
    plan: {
      recuerda: 'sumar fasores con frecuencias múltiplas de una fundamental.',
      retos: 'predecir cómo suena una cuadrada con solo armónicos impares y por qué decaen como $1/n$.',
    },
  },
  {
    id: 'transformada-y-dft',
    numero: 3,
    titulo: 'Transformada y DFT',
    resumen: 'Del espectro de líneas al espectro continuo, y de ahí al espectrograma.',
    experimento: 'Espectrograma en vivo de melodías, batería y micrófono',
    estado: 'proximamente',
    plan: {
      recuerda: 'los coeficientes de la serie de Fourier de una cuadrada.',
      retos: 'predecir dónde aparecen los picos de la DFT de una nota, y por qué la ventana ensancha la línea.',
    },
  },
  {
    id: 'sistemas-lti',
    numero: 4,
    titulo: 'Sistemas LTI y filtros',
    resumen: 'Un filtro multiplica el espectro por la respuesta en frecuencia.',
    experimento: 'Ecualizador y pasa bajas ideal y práctico sobre la pieza',
    estado: 'proximamente',
    plan: {
      recuerda: 'leer el espectrograma de la pieza.',
      retos: 'predecir qué armónicos sobreviven a un pasa bajas y cómo cambia el timbre.',
    },
  },
  {
    id: 'muestreo',
    numero: 5,
    titulo: 'Muestreo y aliasing',
    resumen: 'Por debajo de Nyquist, las notas se doblan sobre sí mismas.',
    experimento: 'Reducir la frecuencia de muestreo y oír las notas dobladas',
    estado: 'proximamente',
    plan: {
      recuerda: 'qué hace un pasa bajas al espectro.',
      retos: 'calcular la frecuencia alias $|f - k f_s|$ y predecir qué nota se oirá.',
    },
  },
  {
    id: 'pcm',
    numero: 6,
    titulo: 'PCM y cuantización',
    resumen: 'Cada bit añade unos 6 dB de relación señal a ruido.',
    experimento: 'Reducir de 16 a 4 bits y oír el ruido de cuantización',
    estado: 'proximamente',
    plan: {
      recuerda: 'la condición de Nyquist.',
      retos: 'predecir la SQNR con $n$ bits a partir de $6{,}02\\,n + 1{,}76$ dB.',
    },
  },
  {
    id: 'modulacion-delta',
    numero: 7,
    titulo: 'Modulación delta',
    resumen: 'Un bit por muestra: subir o bajar un escalón.',
    experimento: 'Sobrecarga de pendiente en el ataque de un tambor',
    estado: 'proximamente',
    plan: {
      recuerda: 'el ruido de cuantización de PCM.',
      retos: 'predecir cuándo aparece la sobrecarga de pendiente según $\\Delta$ y $f_s$.',
    },
  },
  {
    id: 'codificacion-de-linea',
    numero: 8,
    titulo: 'Codificación de línea',
    resumen: 'Los bits se vuelven pulsos, y cada código tiene su propio espectro.',
    experimento: 'Patrones rítmicos como trenes de pulsos NRZ, RZ y Manchester',
    estado: 'proximamente',
    plan: {
      recuerda: 'la secuencia de bits de la modulación delta.',
      retos: 'comparar la componente DC y el ancho de banda de cada código.',
    },
  },
];

const componentes = import.meta.glob<{ default: Component }>('./*/Leccion.svelte');
const fuentes = import.meta.glob<string>('./*/Leccion.svelte', { query: '?raw', import: 'default', eager: true });

export function buscarModulo(id: string): Modulo | undefined {
  return MODULOS.find((m) => m.id === id);
}

export function vecinos(id: string): { anterior?: Modulo; siguiente?: Modulo } {
  const i = MODULOS.findIndex((m) => m.id === id);
  return { anterior: MODULOS[i - 1], siguiente: MODULOS[i + 1] };
}

/** Carga el componente de la lección, o null si el módulo aún no tiene. */
export async function cargarLeccion(id: string): Promise<Component | null> {
  const cargar = componentes[`./${id}/Leccion.svelte`];
  return cargar ? (await cargar()).default : null;
}

/**
 * Ids de los retos de un módulo, leídos de su lección (`<Reto id="…">`).
 * Así el progreso de cualquier módulo se conoce sin montarlo.
 */
export function retosDe(id: string): string[] {
  const fuente = fuentes[`./${id}/Leccion.svelte`] ?? '';
  return [...new Set([...fuente.matchAll(/<Reto\b[^>]*?\bid="([^"]+)"/g)].map((m) => m[1]))];
}
