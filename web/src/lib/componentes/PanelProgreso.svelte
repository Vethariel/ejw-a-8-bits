<script lang="ts">
  import { reiniciarProgreso, respuestas } from '../estado/progreso';
  import { miSenal } from '../estado/senal';
  import { pasosVistos, ultimaPosicion } from '../estado/posicion';
  import { nombreDeNota } from '../dsp/notas';

  const total = $derived(Object.keys($respuestas).length);

  function reiniciar() {
    if (confirm('¿Borrar tus respuestas, tu señal y tu posición guardadas en este navegador?')) {
      reiniciarProgreso();
      miSenal.set(null);
      pasosVistos.set({});
      ultimaPosicion.set(null);
    }
  }
</script>

<div class="panel">
  <p>
    {#if total === 0}
      Aún no has respondido ningún reto.
    {:else}
      Has respondido {total} {total === 1 ? 'reto' : 'retos'}.
    {/if}
    {#if $miSenal}
      Tu señal: <strong>{$miSenal.map((n) => nombreDeNota(n.nota)).join(' + ')}</strong>.
    {/if}
  </p>
  <p class="nota">Todo se guarda solo en este navegador. No hay cuentas ni se envía nada.</p>
  {#if total > 0 || $miSenal}
    <button type="button" class="secundario" onclick={reiniciar}>Reiniciar progreso</button>
  {/if}
</div>

<style>
  .panel p { margin: 0 0 0.5rem; }
  .nota { color: var(--tenue); font-size: 0.9rem; }
</style>
