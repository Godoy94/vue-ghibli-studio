<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import FilmCard from "./components/FilmCard.vue";
import FilmDetailModal from "./components/FilmDetailModal.vue";
import FilmFilters from "./components/FilmFilters.vue";
import StudioHeader from "./components/StudioHeader.vue";
import { useWatchTracker } from "./composables/useWatchTracker";
import {
  extractDirectors,
  fetchGhibliCatalog,
  filterAndSortFilms,
  getFilmLocations,
  getFilmPeople,
} from "./services/ghibliApi";
import type {
  DecadeFilter,
  GhibliFilm,
  GhibliLocation,
  GhibliPerson,
  SortOption,
} from "./types/ghibli";

const activeTab = ref<"all" | "watched">("all");
const search = ref("");
const director = ref("");
const decade = ref<DecadeFilter>("all");
const sortBy = ref<SortOption>("rt-desc");

const films = ref<GhibliFilm[]>([]);
const people = ref<GhibliPerson[]>([]);
const locations = ref<GhibliLocation[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const selectedFilm = ref<GhibliFilm | null>(null);

const {
  watchedIds,
  watchedCount,
  averageRating,
  isWatched,
  getRating,
  toggleWatched,
  setRating,
  clearTracker,
} = useWatchTracker();

let activeController: AbortController | null = null;

async function loadCatalog() {
  activeController?.abort();
  const controller = new AbortController();
  activeController = controller;

  loading.value = true;
  error.value = null;

  try {
    const catalog = await fetchGhibliCatalog(controller.signal);
    films.value = catalog.films;
    people.value = catalog.people;
    locations.value = catalog.locations;
  } catch (err) {
    if (!(err instanceof DOMException && err.name === "AbortError")) {
      error.value =
        err instanceof Error
          ? err.message
          : "Erro inesperado ao carregar o catálogo do Studio Ghibli.";
      films.value = [];
    }
  } finally {
    if (activeController === controller) {
      loading.value = false;
    }
  }
}

onMounted(() => {
  void loadCatalog();
});

onUnmounted(() => {
  activeController?.abort();
});

const directors = computed(() => extractDirectors(films.value));

const visibleFilms = computed(() =>
  filterAndSortFilms(films.value, {
    search: search.value,
    director: director.value,
    decade: decade.value,
    sortBy: sortBy.value,
    onlyWatched: activeTab.value === "watched",
    watchedIds: watchedIds.value,
  }),
);

const selectedFilmPeople = computed(() =>
  selectedFilm.value ? getFilmPeople(selectedFilm.value, people.value) : [],
);

const selectedFilmLocations = computed(() =>
  selectedFilm.value ? getFilmLocations(selectedFilm.value, locations.value) : [],
);

function resetFilters() {
  search.value = "";
  director.value = "";
  decade.value = "all";
  sortBy.value = "rt-desc";
}
</script>

<template>
  <div class="studio-shell">
    <StudioHeader
      :active-tab="activeTab"
      :total-films="films.length"
      :watched-count="watchedCount"
      :average-rating="averageRating"
      @change-tab="(tab) => (activeTab = tab)"
    />

    <main class="container main-area">
      <FilmFilters
        v-model:search="search"
        v-model:director="director"
        v-model:decade="decade"
        v-model:sort-by="sortBy"
        :directors="directors"
        @reset="resetFilters"
      />

      <div class="results-bar">
        <p class="results-text">
          <template v-if="loading">Consultando filmografia do Studio Ghibli...</template>
          <template v-else>
            Exibindo {{ visibleFilms.length }} de {{ films.length }} filmes
            <span v-if="activeTab === 'watched'">(aba Assistidos)</span>
          </template>
        </p>

        <button
          v-if="activeTab === 'watched' && watchedCount > 0"
          type="button"
          class="btn-danger"
          @click="clearTracker"
        >
          Limpar histórico
        </button>
      </div>

      <section
        v-if="loading"
        class="films-grid"
        aria-label="Carregando filmes do Studio Ghibli"
        aria-busy="true"
      >
        <div v-for="n in 8" :key="n" class="skeleton-card">
          <div class="skeleton-poster" />
          <div class="skeleton-body">
            <div class="skeleton-line short" />
            <div class="skeleton-line" />
            <div class="skeleton-line medium" />
          </div>
        </div>
      </section>

      <section v-else-if="error" class="state-panel error-panel" role="alert">
        <h2>Não foi possível carregar os filmes</h2>
        <p>{{ error }}</p>
        <button type="button" class="btn-primary" @click="loadCatalog">
          Tentar novamente
        </button>
      </section>

      <section v-else-if="visibleFilms.length === 0" class="state-panel" role="status">
        <h2>
          {{
            activeTab === "watched" && watchedCount === 0
              ? "Nenhum filme marcado como assistido"
              : "Nenhum filme encontrado com esses filtros"
          }}
        </h2>
        <p>
          {{
            activeTab === "watched" && watchedCount === 0
              ? "Marque filmes como assistidos ou avalie com estrelas para acompanhar sua maratona Ghibli."
              : "Tente outro título, diretor ou década."
          }}
        </p>
        <button
          type="button"
          class="btn-secondary"
          @click="activeTab === 'watched' && watchedCount === 0 ? (activeTab = 'all') : resetFilters()"
        >
          {{ activeTab === "watched" && watchedCount === 0 ? "Ver todos os filmes" : "Limpar filtros" }}
        </button>
      </section>

      <section v-else class="films-grid" aria-label="Catálogo de filmes do Studio Ghibli">
        <FilmCard
          v-for="film in visibleFilms"
          :key="film.id"
          :film="film"
          :watched="isWatched(film.id)"
          :rating="getRating(film.id)"
          @open="(item) => (selectedFilm = item)"
          @toggle-watched="toggleWatched"
          @rate="setRating"
        />
      </section>
    </main>

    <footer class="studio-footer">
      <div class="container footer-inner">
        <span>Dados públicos fornecidos pela Studio Ghibli API (/films, /people, /locations).</span>
        <span>Universo Ghibli • Vue 3.5 + TypeScript</span>
      </div>
    </footer>

    <FilmDetailModal
      v-if="selectedFilm"
      :film="selectedFilm"
      :watched="isWatched(selectedFilm.id)"
      :rating="getRating(selectedFilm.id)"
      :people="selectedFilmPeople"
      :locations="selectedFilmLocations"
      @close="selectedFilm = null"
      @toggle-watched="toggleWatched"
      @rate="setRating"
    />
  </div>
</template>
