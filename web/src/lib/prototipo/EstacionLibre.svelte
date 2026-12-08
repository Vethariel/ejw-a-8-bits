<script lang="ts">
  import { guardarCancion, type Cancion } from './cancion';
  import type { Escenario } from './escenario';
  import type { EstacionLibre } from './libre';
  import Lienzo from './Lienzo.svelte';
  import type { Pincel } from './pixel';
  import { dibujarStereo } from './stereo';

  // Una estación del taller libre: su lugar dibujado, Stereo quieto en su
  // sitio y los instrumentos con todo destapado. Sin motor de escenas.
  let { estacion }: { estacion: EstacionLibre } = $props();

  // svelte-ignore state_referenced_locally
  const escenario = estacion.escenario as Escenario;
  // svelte-ignore state_referenced_locally
  let estado = $state(estacion.estado());
  const Instrumentos = escenario.instrumentos;

  function dibujar(p: Pincel, t: number) {
    escenario.dibujar(p, t, estado);
    dibujarStereo(p, escenario.stereo.x, escenario.stereo.y, { pose: 'quieto', ojos: 'normal', mirada: 'frente', cambio: 0, mejillas: false, hablando: false, t });
  }

  // La canción que se edita aquí es la del estudiante: se guarda al vuelo.
  $effect(() => {
    if (estacion.guardaCancion) guardarCancion($state.snapshot((estado as unknown as { cancion: Cancion }).cancion));
  });
</script>

<Lienzo {dibujar} />
{#if Instrumentos}
  <Instrumentos {estado} onaccion={() => {}} />
{/if}
