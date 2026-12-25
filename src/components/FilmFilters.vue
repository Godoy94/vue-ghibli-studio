<script setup lang="ts">
import type { DecadeFilter, SortOption } from "../types/ghibli";

defineProps<{
  search: string;
  director: string;
  decade: DecadeFilter;
  sortBy: SortOption;
  directors: string[];
}>();

const emit = defineEmits<{
  (e: "update:search", value: string): void;
  (e: "update:director", value: string): void;
  (e: "update:decade", value: DecadeFilter): void;
  (e: "update:sortBy", value: SortOption): void;
  (e: "reset"): void;
}>();

const DECADE_OPTIONS: Array<{ value: DecadeFilter; label: string }> = [
  { value: "all", label: "Todas as décadas" },
  { value: "1980s", label: "Anos 1980" },
  { value: "1990s", label: "Anos 1990" },
  { value: "2000s", label: "Anos 2000" },
  { value: "2010s+", label: "Anos 2010+" },
];
</script>

<template>
  <section class="filters-panel" aria-label="Busca e filtros da filmografia">
    <div class="filters-grid">
      <div class="filter-field search-field">
        <label for="ghibli-search" class="field-label">Buscar filme ou diretor</label>
        <input
          id="ghibli-search"
          type="search"
          :value="search"
          placeholder="Ex.: Spirited Away, Totoro, Miyazaki, Laputa..."
          @input="emit('update:search', ($event.target as HTMLInputElement).value)"
        />
      </div>

      <div class="filter-field">
        <label for="ghibli-director" class="field-label">Direção</label>
        <select
          id="ghibli-director"
          :value="director"
          @change="emit('update:director', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Todos os diretores</option>
          <option v-for="item in directors" :key="item" :value="item">
            {{ item }}
          </option>
        </select>
      </div>

      <div class="filter-field">
        <label for="ghibli-sort" class="field-label">Ordenar por</label>
        <select
          id="ghibli-sort"
          :value="sortBy"
          @change="emit('update:sortBy', ($event.target as HTMLSelectElement).value as SortOption)"
        >
          <option value="rt-desc">Maior nota Rotten Tomatoes</option>
          <option value="rt-asc">Menor nota Rotten Tomatoes</option>
          <option value="year-desc">Mais recentes</option>
          <option value="year-asc">Mais antigos</option>
          <option value="runtime-desc">Maior duração</option>
        </select>
      </div>
    </div>

    <div class="decade-bar">
      <span class="decade-label">Década:</span>
      <div class="decade-chips" role="group" aria-label="Filtrar por década">
        <button
          v-for="opt in DECADE_OPTIONS"
          :key="opt.value"
          type="button"
          class="decade-chip"
          :class="{ active: decade === opt.value }"
          :aria-pressed="decade === opt.value"
          @click="emit('update:decade', opt.value)"
        >
          {{ opt.label }}
        </button>
      </div>

      <button
        v-if="search || director || decade !== 'all' || sortBy !== 'rt-desc'"
        type="button"
        class="btn-ghost reset-btn"
        @click="emit('reset')"
      >
        Limpar filtros
      </button>
    </div>
  </section>
</template>
