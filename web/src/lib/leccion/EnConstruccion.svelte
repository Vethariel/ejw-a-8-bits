<script lang="ts">
  import type { Modulo } from '../lecciones';
  import { conMatematicas } from '../matematicas';
  import Leccion from './Leccion.svelte';
  import Paso from './Paso.svelte';
  import Pantalla from './Pantalla.svelte';

  /** Lección provisional para los módulos que aún no tienen la suya: muestra el plan. */
  let { modulo }: { modulo: Modulo } = $props();
</script>

<Leccion id={modulo.id}>
  <Paso titulo="Plan del módulo">
    <Pantalla>
      <p class="aviso">Este módulo está en construcción.</p>
      <p>{modulo.resumen}</p>
      <ul>
        <li><strong>Experimento:</strong> {modulo.experimento}.</li>
        {#if modulo.plan}
          <li><strong>Recuerda:</strong> {@html conMatematicas(modulo.plan.recuerda)}</li>
          <li><strong>Retos:</strong> {@html conMatematicas(modulo.plan.retos)}</li>
        {/if}
      </ul>
    </Pantalla>
  </Paso>
</Leccion>

<style>
  .aviso {
    display: inline-block;
    border: 2px dashed var(--alerta);
    padding: 0.5rem 0.9rem;
    color: var(--alerta);
  }
  li {
    margin-bottom: 0.4rem;
  }
</style>
