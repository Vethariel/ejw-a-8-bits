<script setup lang="ts">
// Stereo dibujado con el código del taller (scripts/dibujar-stereo.ts),
// ampliado por píxeles enteros y sin suavizado, como en el taller.
import { computed } from 'vue';

const TAMANOS = {
  saludo: [41, 63],
  senala: [49, 63],
  pecho: [37, 63],
  dedo: [40, 63],
  brazos: [58, 63],
} as const;

const props = withDefaults(defineProps<{ pose: keyof typeof TAMANOS; escala?: number }>(), { escala: 4 });

const tamano = computed(() => TAMANOS[props.pose].map((n) => n * props.escala));
const src = computed(() => `${import.meta.env.BASE_URL}img/stereo/${props.pose}.png`);
</script>

<template>
  <img
    class="stereo-dibujo"
    :src="src"
    :width="tamano[0]"
    :height="tamano[1]"
    alt="Stereo, el robot del taller"
  />
</template>

<style scoped>
.stereo-dibujo {
  image-rendering: pixelated;
  filter: drop-shadow(6px 6px 0 rgb(0 0 0 / 0.35));
}
</style>
