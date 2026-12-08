/**
 * Un escenario es un lugar del taller donde ocurre una escena: lo que se
 * dibuja, dónde está Stereo, las anclas que no son HTML y los efectos que el
 * guion cuenta en prosa. El motor (Escena.svelte) corre el guion encima.
 */
import type { Component } from 'svelte';
import type { Pincel } from './pixel';

/** Un rectángulo del escenario, en píxeles de 1600 × 900. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Dónde va la etiqueta de una anotación respecto del ancla. */
  lado?: 'arriba' | 'abajo' | 'izq' | 'der';
}

export interface Cosa extends Rect {
  nombre: string;
}

export type EstadoEscenario = Record<string, unknown>;

export interface Escenario<E extends EstadoEscenario = EstadoEscenario> {
  /** Esquina superior izquierda del dibujo de Stereo, en píxeles del taller. */
  stereo: { x: number; y: number };
  estadoInicial(): E;
  dibujar(p: Pincel, t: number, estado: E): void;
  /** Anclas dibujadas en el lienzo; las del HTML se buscan por data-ancla. */
  anclas?: Record<string, Rect>;
  /** Lo que se identifica en pausa. */
  cosas: Cosa[];
  /** Un efecto de la puesta en escena propio de este lugar. */
  efecto?(nombre: string, estado: E): void;
  mostrar?(que: string, estado: E): void;
  /** Los valores de una decisión del estudiante para `segun {variable}`, del más general al más preciso. */
  variable?(nombre: string, estado: E): string[];
  /** Al cerrar una sección. */
  marca?(estado: E): void;
  /** Instrumentos en HTML (paneles, perillas); avisan qué ancla tocó el estudiante. */
  instrumentos?: Component<{ onaccion: (ancla: string) => void; estado: E }>;
}
