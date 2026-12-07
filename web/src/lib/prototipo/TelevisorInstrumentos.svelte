<script lang="ts">
  import Parlante from './Parlante.svelte';

  // El panel del parlante, en el hueco del televisor de pruebas (M0-E02).
  let { onaccion }: { onaccion: (ancla: string) => void; estado?: unknown } = $props();
</script>

<div class="panel">
  <Parlante {onaccion} />
</div>

<style>
  .panel {
    position: absolute;
    left: 776px;
    top: 196px;
    width: 380px;
  }
</style>
