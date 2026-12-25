import { computed, ref, watch } from "vue";
import type { FilmProgress, TrackerMap } from "../types/ghibli";

export const TRACKER_STORAGE_KEY = "vue-ghibli-studio:tracker:v1";

function readInitialTracker(): TrackerMap {
  try {
    const raw = window.localStorage.getItem(TRACKER_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const clean: TrackerMap = {};
    for (const [id, entry] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof entry === "object" && entry !== null) {
        const candidate = entry as Partial<FilmProgress>;
        const rating =
          typeof candidate.rating === "number"
            ? Math.min(5, Math.max(0, Math.round(candidate.rating)))
            : 0;
        clean[id] = {
          watched: Boolean(candidate.watched),
          rating,
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function useWatchTracker() {
  const tracker = ref<TrackerMap>(readInitialTracker());

  watch(
    tracker,
    (value) => {
      try {
        window.localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(value));
      } catch {
        // Ignore storage errors
      }
    },
    { deep: true },
  );

  function getProgress(filmId: string): FilmProgress {
    return tracker.value[filmId] ?? { watched: false, rating: 0 };
  }

  function isWatched(filmId: string): boolean {
    return getProgress(filmId).watched;
  }

  function getRating(filmId: string): number {
    return getProgress(filmId).rating;
  }

  function toggleWatched(filmId: string): void {
    const current = getProgress(filmId);
    tracker.value = {
      ...tracker.value,
      [filmId]: {
        watched: !current.watched,
        rating: !current.watched ? current.rating : 0,
      },
    };
  }

  function setRating(filmId: string, stars: number): void {
    const clamped = Math.min(5, Math.max(0, Math.round(stars)));
    tracker.value = {
      ...tracker.value,
      [filmId]: {
        watched: clamped > 0 ? true : getProgress(filmId).watched,
        rating: clamped,
      },
    };
  }

  function clearTracker(): void {
    tracker.value = {};
  }

  const watchedIds = computed(() => {
    const ids = new Set<string>();
    for (const [id, entry] of Object.entries(tracker.value)) {
      if (entry.watched) ids.add(id);
    }
    return ids;
  });

  const watchedCount = computed(() => watchedIds.value.size);

  const averageRating = computed(() => {
    const rated = Object.values(tracker.value).filter((entry) => entry.rating > 0);
    if (rated.length === 0) return 0;
    const sum = rated.reduce((acc, entry) => acc + entry.rating, 0);
    return Number((sum / rated.length).toFixed(1));
  });

  return {
    tracker,
    watchedIds,
    watchedCount,
    averageRating,
    getProgress,
    isWatched,
    getRating,
    toggleWatched,
    setRating,
    clearTracker,
  };
}
