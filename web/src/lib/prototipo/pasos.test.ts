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

  it('nombra las banderitas con el título de su sección', () => {
    expect(pasos.filter((p) => p.t === 'marca').map((p) => p.nombre)).toEqual([
      'La bienvenida',
      'La EJW-8, terminada pero muda',
      'La fábrica y el lanzamiento',
      'Por qué se llama Stereo',
      'La consola anterior',
      'La pregunta',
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
