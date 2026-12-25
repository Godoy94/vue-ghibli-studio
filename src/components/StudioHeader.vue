<script setup lang="ts">
defineProps<{
  activeTab: "all" | "watched";
  totalFilms: number;
  watchedCount: number;
  averageRating: number;
}>();

const emit = defineEmits<{
  (e: "change-tab", tab: "all" | "watched"): void;
}>();
</script>

<template>
  <header class="studio-header">
    <div class="container header-inner">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">SG</span>
        <div>
          <h1>Universo Ghibli</h1>
          <p class="brand-subtitle">
            Filmografia interativa do Studio Ghibli via Studio Ghibli API
          </p>
        </div>
      </div>

      <div class="header-right">
        <div class="kpi-strip" aria-label="Resumo do seu progresso">
          <span class="kpi-pill">{{ watchedCount }}/{{ totalFilms }} assistidos</span>
          <span v-if="averageRating > 0" class="kpi-pill kpi-star">
            Média ★ {{ averageRating.toFixed(1) }}
          </span>
        </div>

        <nav class="tab-nav" aria-label="Alternar visualização">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'all' }"
            :aria-pressed="activeTab === 'all'"
            @click="emit('change-tab', 'all')"
          >
            Todos os Filmes
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'watched' }"
            :aria-pressed="activeTab === 'watched'"
            @click="emit('change-tab', 'watched')"
          >
            Assistidos
            <span class="tab-count">{{ watchedCount }}</span>
          </button>
        </nav>
      </div>
    </div>
  </header>
</template>
