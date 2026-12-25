import { nextTick } from "vue";
import { beforeEach, describe, expect, it } from "vitest";
import { TRACKER_STORAGE_KEY, useWatchTracker } from "./useWatchTracker";

describe("useWatchTracker composable", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts empty when localStorage has no tracker data", () => {
    const tracker = useWatchTracker();
    expect(tracker.watchedCount.value).toBe(0);
    expect(tracker.averageRating.value).toBe(0);
    expect(tracker.isWatched("f1")).toBe(false);
    expect(tracker.getRating("f1")).toBe(0);
  });

  it("hydrates valid state from localStorage and ignores malformed JSON", () => {
    window.localStorage.setItem(
      TRACKER_STORAGE_KEY,
      JSON.stringify({ f1: { watched: true, rating: 5 }, f2: { watched: true, rating: 3 } }),
    );
    const hydrated = useWatchTracker();
    expect(hydrated.watchedCount.value).toBe(2);
    expect(hydrated.averageRating.value).toBe(4);

    window.localStorage.setItem(TRACKER_STORAGE_KEY, "{broken");
    const recovered = useWatchTracker();
    expect(recovered.watchedCount.value).toBe(0);
  });

  it("toggles watched state and resets rating when unmarked", async () => {
    const tracker = useWatchTracker();
    tracker.setRating("f1", 5);
    expect(tracker.isWatched("f1")).toBe(true);
    expect(tracker.getRating("f1")).toBe(5);

    tracker.toggleWatched("f1");
    expect(tracker.isWatched("f1")).toBe(false);
    expect(tracker.getRating("f1")).toBe(0);

    await nextTick();
    expect(window.localStorage.getItem(TRACKER_STORAGE_KEY)).toContain("f1");
  });

  it("clamps star ratings between 0 and 5 and automatically marks watched when > 0", () => {
    const tracker = useWatchTracker();
    tracker.setRating("f1", 9);
    expect(tracker.getRating("f1")).toBe(5);
    expect(tracker.isWatched("f1")).toBe(true);

    tracker.setRating("f2", -3);
    expect(tracker.getRating("f2")).toBe(0);
  });

  it("computes average rating and clears tracker", () => {
    const tracker = useWatchTracker();
    tracker.setRating("f1", 5);
    tracker.setRating("f2", 4);
    expect(tracker.averageRating.value).toBe(4.5);

    tracker.clearTracker();
    expect(tracker.watchedCount.value).toBe(0);
    expect(tracker.averageRating.value).toBe(0);
  });
});
