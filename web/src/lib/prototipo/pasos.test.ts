import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LINEAS_VOZ } from '#lib/voz/lineas.ts';
import { pasosDeEscena } from './pasos';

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
