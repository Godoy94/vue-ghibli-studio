<script setup lang="ts">
import { formatRuntime } from "../services/ghibliApi";
import type { GhibliFilm } from "../types/ghibli";
import StarRating from "./StarRating.vue";

defineProps<{
  film: GhibliFilm;
  watched: boolean;
  rating: number;
}>();

const emit = defineEmits<{
  (e: "open", film: GhibliFilm): void;
  (e: "toggle-watched", filmId: string): void;
  (e: "rate", filmId: string, stars: number): void;
}>();
</script>

<template>
  <article class="film-card">
    <button
      type="button"
      class="poster-btn"
      :aria-label="`Abrir detalhes de ${film.title}`"
      @click="emit('open', film)"
    >
      <img :src="film.image" :alt="`Pôster de ${film.title}`" loading="lazy" />
      <span class="rt-badge" :title="`Nota Rotten Tomatoes: ${film.rtScore}%`">
        RT {{ film.rtScore }}%
      </span>
      <span v-if="watched" class="watched-ribbon">Assistido</span>
    </button>

    <div class="film-body">
      <div class="film-meta">
        <span>{{ film.releaseYear }}</span>
        <span>•</span>
        <span>{{ formatRuntime(film.runningTime) }}</span>
      </div>

      <h2 class="film-title">
        <button type="button" class="title-trigger" @click="emit('open', film)">
          {{ film.title }}
        </button>
      </h2>

      <p class="film-original">{{ film.originalTitle }} — {{ film.director }}</p>
      <p class="film-synopsis">{{ film.description }}</p>

      <div class="film-tracker-row">
        <StarRating
          :rating="rating"
          :film-title="film.title"
          @rate="(stars) => emit('rate', film.id, stars)"
        />
        <button
          type="button"
          class="btn-watch"
          :class="{ active: watched }"
          :aria-pressed="watched"
          @click="emit('toggle-watched', film.id)"
        >
          {{ watched ? "Assistido ✓" : "Marcar assistido" }}
        </button>
      </div>
    </div>
  </article>
</template>
