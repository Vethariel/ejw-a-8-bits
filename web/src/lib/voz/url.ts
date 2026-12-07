import { asset } from '$app/paths';

type Ruta = Parameters<typeof asset>[0];

/** URL del audio de una línea de Stereo. Los nombres se conocen solo en ejecución. */
export function urlVoz(id: string, version: 'stereo' | 'original' = 'stereo'): string {
  return asset(`/voz/${version}/${id}.mp3` as Ruta);
}
