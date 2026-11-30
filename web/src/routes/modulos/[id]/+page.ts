import { error } from '@sveltejs/kit';
import { MODULOS, buscarModulo, cargarLeccion } from '#lib/lecciones/index.ts';
import type { EntryGenerator, PageLoad } from './$types';

/** Prerenderiza una página por módulo. */
export const entries: EntryGenerator = () => MODULOS.map((m) => ({ id: m.id }));

export const load: PageLoad = async ({ params }) => {
  const modulo = buscarModulo(params.id);
  if (!modulo) error(404, 'Ese módulo no existe');
  return { modulo, Leccion: await cargarLeccion(modulo.id) };
};
