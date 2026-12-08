import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LINEAS_VOZ } from '#lib/voz/lineas.ts';
import { pasosDeEscena } from './pasos';
import { extension, formulaPip, muestrasVentana, SIN_CAMBIOS } from './pip';

const docs = join(__dirname, '..', '..', '..', '..', 'docs', 'guion');
const pasos = pasosDeEscena(readFileSync(join(docs, 'm0', 'M0-E01.md'), 'utf8'), readFileSync(join(docs, 'puesta', 'M0-E01.md'), 'utf8'));

describe('M0-E01 desde el guion y su puesta', () => {
  it('trae los 26 diálogos, con el mismo texto que la voz', () => {
    const dialogos = pasos.filter((p) => p.t === 'dialogo');
    expect(dialogos).toHaveLength(26);
    const voz = new Map(LINEAS_VOZ.map((l) => [l.id, l.texto]));
    for (const d of dialogos) expect(d.texto).toBe(voz.get(d.id));
  });

  it('nombra cada banderita por lo que sigue después de ella', () => {
    expect(pasos.filter((p) => p.t === 'marca').map((p) => p.nombre)).toEqual([
      'La EJW-8, terminada pero muda',
      'La fábrica y el lanzamiento',
      'Por qué se llama Stereo',
      'La consola anterior',
      'La pregunta',
      'Final',
    ]);
  });

  it('pide la tela y aplica los efectos en orden', () => {
    const ids = pasos.map((p) => `${p.t}:${'que' in p ? p.que : 'ancla' in p ? p.ancla : ''}`);
    const pedir = ids.indexOf('pedir:tela');
    expect(pedir).toBeGreaterThan(-1);
    expect(ids.indexOf('accion:quitar-tela')).toBeGreaterThan(pedir);
    expect(ids.indexOf('accion:abrir-tapa')).toBeGreaterThan(ids.indexOf('accion:quitar-tela'));
  });

  it('lleva los ojos de cada línea y sus cambios', () => {
    const l31 = pasos.find((p) => p.id === 'M0-E01-31');
    expect(l31).toMatchObject({ ojos: 'brillantes', mira: 'frente' });
    expect(l31 && 'momentos' in l31 ? l31.momentos?.map((m) => m.en) : []).toEqual([0.35, 0.6, 0.82]);
  });
});

describe('M0-E05: retos', () => {
  const e05 = pasosDeEscena(readFileSync(join(docs, 'm0', 'M0-E05.md'), 'utf8'), readFileSync(join(docs, 'puesta', 'M0-E05.md'), 'utf8'));
  const buscar = (id: string) => e05.find((p) => p.id === id);

  it('lee opciones, la correcta y la retroalimentación de cada una', () => {
    const reto = buscar('M0-E05-29');
    expect(reto?.t).toBe('reto');
    if (reto?.t !== 'reto') return;
    expect(reto.mecanica).toBe('opcion-multiple');
    expect(reto.opciones.map((o) => [o.clave, o.correcta])).toEqual([
      ['a', true],
      ['b', false],
      ['c', false],
      ['d', false],
    ]);
    expect(reto.retro.map((r) => r.voz)).toEqual(['a', 'b', 'c', 'd'].map((c) => `M0-E05-29-retro-${c}`));
  });

  it('lee los rangos del ajuste desde la puesta y confirma con «listo»', () => {
    const reto = buscar('M0-E05-59');
    if (reto?.t !== 'reto') throw new Error('no es un reto');
    expect(reto.valor).toBe('generador.frecuencia');
    expect(reto.rangos?.[0]).toEqual({ clave: 'logrado', desde: 390, hasta: 410 });
    expect(reto.retro.map((r) => r.claves[0])).toEqual(['logrado', 'cerca', 'lejos-vuelta-muy-larga', 'lejos-vuelta-muy-corta']);
    expect(buscar('M0-E05-60')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'generador.frecuencia', reto: 'M0-E05-59' });
  });

  it('pide un control hasta su meta', () => {
    expect(buscar('M0-E05-30')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.frecuencia', meta: 440 });
    expect(buscar('M0-E05-51')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.amplitud', meta: 0.9 });
  });
});

describe('M0-E09: el pip', () => {
  const e09 = pasosDeEscena(readFileSync(join(docs, 'm0', 'M0-E09.md'), 'utf8'), readFileSync(join(docs, 'puesta', 'M0-E09.md'), 'utf8'));
  const buscar = (id: string) => e09.find((p) => p.id === id);

  it('marca el instante en la pantalla y lo evalúa con sus cuatro rangos', () => {
    const reto = buscar('M0-E09-25');
    if (reto?.t !== 'reto') throw new Error('no es un reto');
    expect(reto.valor).toBe('osciloscopio.instante');
    expect(reto.rangos?.map((r) => r.clave)).toEqual(['logrado', 'cerca', 'lejos-antes', 'lejos-despues']);
    expect(reto.retro.map((r) => r.claves[0])).toEqual(['logrado', 'cerca', 'lejos-antes', 'lejos-despues']);
    expect(buscar('M0-E09-26')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'osciloscopio.instante', reto: 'M0-E09-25' });
  });

  it('pide mover y apretar hasta su meta, y dar vuelta con un clic', () => {
    expect(buscar('M0-E09-29')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.mover', meta: 0.5 });
    expect(buscar('M0-E09-43')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.apretar', meta: 2 });
    expect(buscar('M0-E09-52')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.apretar', meta: 0.5 });
    expect(buscar('M0-E09-67')).toMatchObject({ t: 'pedir', modo: 'clic', ancla: 'generador.dar_vuelta' });
    expect(e09.filter((p) => p.t === 'sonido').map((p) => p.id)).toEqual(['M0-E09-12', 'M0-E09-32', 'M0-E09-46', 'M0-E09-55', 'M0-E09-70']);
  });
});

describe('el pip y sus transformaciones', () => {
  it('escribe la fórmula de cada juguete y de la mezcla', () => {
    expect(formulaPip(SIN_CAMBIOS)).toBe('x(t)');
    expect(formulaPip({ mover: 0.5, apretar: 1, vuelta: false })).toBe('x(t - 0{,}5)');
    expect(formulaPip({ mover: 0, apretar: 2, vuelta: false })).toBe('x(2t)');
    expect(formulaPip({ mover: 0, apretar: 0.5, vuelta: false })).toBe('x(0{,}5t)');
    expect(formulaPip({ mover: 0, apretar: 1, vuelta: true })).toBe('x(-t)');
    expect(formulaPip({ mover: 0.3, apretar: 2, vuelta: true })).toBe('x(-2(t - 0{,}3))');
    expect(formulaPip({ mover: -0.2, apretar: 1, vuelta: false })).toBe('x(t + 0{,}2)');
  });

  it('apretar encoge el pip hacia el cero y dar vuelta lo deja antes del cero', () => {
    expect(extension({ mover: 0.5, apretar: 1, vuelta: false })).toEqual({ desde: 0.5, hasta: 0.9 });
    expect(extension({ mover: 0, apretar: 2, vuelta: false })).toEqual({ desde: 0, hasta: 0.2 });
    expect(extension({ mover: 0, apretar: 1, vuelta: true })).toEqual({ desde: -0.4, hasta: 0 });
  });

  it('suena dentro de la ventana, cuando la línea que corre pasa por él', () => {
    const fm = 8000;
    const muestras = muestrasVentana({ mover: 0.5, apretar: 1, vuelta: false }, fm);
    expect(muestras).toHaveLength(2 * fm);
    const primera = muestras.findIndex((m) => Math.abs(m) > 1e-3);
    // Medio segundo después del cero, que está a un segundo del borde.
    expect(primera / fm).toBeCloseTo(1.5, 2);
    expect(Math.max(...muestras.map(Math.abs))).toBeLessThanOrEqual(0.5);
  });
});
