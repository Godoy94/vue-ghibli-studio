<script setup lang="ts">
defineProps<{
  rating: number;
  filmTitle: string;
}>();

const emit = defineEmits<{
  (e: "rate", stars: number): void;
}>();
</script>

<template>
  <div class="star-rating" role="group" :aria-label="`Avaliação de ${filmTitle}`">
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      class="star-btn"
      :class="{ filled: star <= rating }"
      :aria-label="`Avaliar ${filmTitle} com ${star} estrela(s)`"
      :aria-pressed="star <= rating"
      @click="emit('rate', star === rating ? 0 : star)"
    >
      ★
    </button>
  </div>
</template>
