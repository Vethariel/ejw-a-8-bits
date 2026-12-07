/**
 * Carga una escena del guion y su puesta en escena desde docs/, como texto.
 * Cada archivo se pide solo cuando hace falta.
 */
import { pasosDeEscena, type Paso } from './pasos';

const GUIONES = import.meta.glob<string>('../../../../docs/guion/m*/M*-E*.md', { query: '?raw', import: 'default' });
const PUESTAS = import.meta.glob<string>('../../../../docs/guion/puesta/M*-E*.md', { query: '?raw', import: 'default' });

const buscar = (mapa: Record<string, () => Promise<string>>, id: string) =>
  Object.entries(mapa).find(([ruta]) => ruta.endsWith(`/${id}.md`))?.[1];

export async function cargarEscena(id: string): Promise<Paso[]> {
  const guion = buscar(GUIONES, id);
  if (!guion) throw new Error(`No existe la escena ${id} en docs/guion/.`);
  const puesta = buscar(PUESTAS, id);
  return pasosDeEscena(await guion(), puesta ? await puesta() : undefined);
}
