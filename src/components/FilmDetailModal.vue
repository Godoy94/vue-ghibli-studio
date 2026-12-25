<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { formatRuntime } from "../services/ghibliApi";
import type { GhibliFilm, GhibliLocation, GhibliPerson } from "../types/ghibli";
import StarRating from "./StarRating.vue";

defineProps<{
  film: GhibliFilm;
  watched: boolean;
  rating: number;
  people: GhibliPerson[];
  locations: GhibliLocation[];
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "toggle-watched", filmId: string): void;
  (e: "rate", filmId: string, stars: number): void;
}>();

function handleKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    emit("close");
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div
    class="modal-backdrop"
    role="presentation"
    @click="(event) => event.target === event.currentTarget && emit('close')"
  >
    <div class="film-dialog" role="dialog" aria-modal="true" aria-labelledby="film-modal-title">
      <div class="dialog-banner">
        <img :src="film.movieBanner" :alt="`Cena de ${film.title}`" />
        <button
          type="button"
          class="dialog-close"
          aria-label="Fechar detalhes do filme"
          @click="emit('close')"
        >
          Fechar
        </button>
      </div>

      <div class="dialog-content">
        <div class="dialog-poster-col">
          <img class="dialog-poster" :src="film.image" :alt="`Pôster de ${film.title}`" />
          <div class="dialog-tracker-box">
            <button
              type="button"
              class="btn-watch full-width"
              :class="{ active: watched }"
              :aria-pressed="watched"
              @click="emit('toggle-watched', film.id)"
            >
              {{ watched ? "Marcado como assistido ✓" : "Marcar como assistido" }}
            </button>
            <div class="dialog-rating-row">
              <span>Sua nota:</span>
              <StarRating
                :rating="rating"
                :film-title="film.title"
                @rate="(stars) => emit('rate', film.id, stars)"
              />
            </div>
          </div>
        </div>

        <div class="dialog-info-col">
          <span class="rt-pill">Rotten Tomatoes: {{ film.rtScore }}%</span>
          <h2 id="film-modal-title">{{ film.title }}</h2>
          <p class="dialog-original">
            {{ film.originalTitle }} ({{ film.originalTitleRomanised }})
          </p>

          <dl class="dialog-facts">
            <div>
              <dt>Direção</dt>
              <dd>{{ film.director }}</dd>
            </div>
            <div>
              <dt>Produção</dt>
              <dd>{{ film.producer }}</dd>
            </div>
            <div>
              <dt>Lançamento</dt>
              <dd>{{ film.releaseYear }}</dd>
            </div>
            <div>
              <dt>Duração</dt>
              <dd>{{ formatRuntime(film.runningTime) }}</dd>
            </div>
          </dl>

          <div class="dialog-section">
            <h3>Sinopse</h3>
            <p>{{ film.description }}</p>
          </div>

          <div v-if="people.length > 0" class="dialog-section">
            <h3>Personagens em destaque ({{ people.length }})</h3>
            <div class="tag-list">
              <span v-for="person in people.slice(0, 8)" :key="person.id" class="info-tag">
                {{ person.name }}
              </span>
            </div>
          </div>

          <div v-if="locations.length > 0" class="dialog-section">
            <h3>Locais do filme ({{ locations.length }})</h3>
            <div class="tag-list">
              <span v-for="loc in locations.slice(0, 6)" :key="loc.id" class="info-tag loc-tag">
                {{ loc.name }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
