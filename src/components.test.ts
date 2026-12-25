import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import FilmCard from "./components/FilmCard.vue";
import FilmFilters from "./components/FilmFilters.vue";
import StarRating from "./components/StarRating.vue";
import StudioHeader from "./components/StudioHeader.vue";
import type { GhibliFilm } from "./types/ghibli";

const filmSample: GhibliFilm = {
  id: "totoro",
  title: "My Neighbor Totoro",
  originalTitle: "となりのトトロ",
  originalTitleRomanised: "Tonari no Totoro",
  image: "https://img/totoro.jpg",
  movieBanner: "https://img/totoro-b.jpg",
  description: "Duas irmãs descobrem espíritos da floresta.",
  director: "Hayao Miyazaki",
  producer: "Hayao Miyazaki",
  releaseYear: 1988,
  runningTime: 86,
  rtScore: 93,
  url: "https://ghibliapi.vercel.app/films/totoro",
};

describe("Vue UI Components", () => {
  it("StudioHeader displays KPIs and emits tab changes", async () => {
    const wrapper = mount(StudioHeader, {
      props: {
        activeTab: "all",
        totalFilms: 22,
        watchedCount: 5,
        averageRating: 4.6,
      },
    });

    expect(wrapper.text()).toContain("5/22 assistidos");
    expect(wrapper.text()).toContain("Média ★ 4.6");
    await wrapper.findAll(".tab-btn")[1].trigger("click");
    expect(wrapper.emitted("change-tab")).toEqual([["watched"]]);
  });

  it("StarRating emits selected star and toggles off when clicking active star", async () => {
    const wrapper = mount(StarRating, {
      props: { rating: 3, filmTitle: "Totoro" },
    });

    await wrapper.findAll(".star-btn")[4].trigger("click");
    expect(wrapper.emitted("rate")?.[0]).toEqual([5]);

    await wrapper.findAll(".star-btn")[2].trigger("click");
    expect(wrapper.emitted("rate")?.[1]).toEqual([0]);
  });

  it("FilmCard emits open, toggle-watched, and rate events", async () => {
    const wrapper = mount(FilmCard, {
      props: { film: filmSample, watched: false, rating: 0 },
    });

    expect(wrapper.text()).toContain("RT 93%");
    expect(wrapper.text()).toContain("1h 26min");

    await wrapper.find(".title-trigger").trigger("click");
    expect(wrapper.emitted("open")?.[0]).toEqual([filmSample]);

    await wrapper.find(".btn-watch").trigger("click");
    expect(wrapper.emitted("toggle-watched")?.[0]).toEqual(["totoro"]);

    await wrapper.findAll(".star-btn")[3].trigger("click");
    expect(wrapper.emitted("rate")?.[0]).toEqual(["totoro", 4]);
  });

  it("FilmFilters emits updates for search, director, decade, sort, and reset", async () => {
    const wrapper = mount(FilmFilters, {
      props: {
        search: "Totoro",
        director: "Hayao Miyazaki",
        decade: "1980s",
        sortBy: "rt-desc",
        directors: ["Hayao Miyazaki", "Isao Takahata"],
      },
    });

    await wrapper.find("#ghibli-search").setValue("Kiki");
    expect(wrapper.emitted("update:search")?.[0]).toEqual(["Kiki"]);

    await wrapper.find("#ghibli-director").setValue("Isao Takahata");
    expect(wrapper.emitted("update:director")?.[0]).toEqual(["Isao Takahata"]);

    await wrapper.find("#ghibli-sort").setValue("runtime-desc");
    expect(wrapper.emitted("update:sortBy")?.[0]).toEqual(["runtime-desc"]);

    await wrapper.find(".reset-btn").trigger("click");
    expect(wrapper.emitted("reset")).toHaveLength(1);
  });

  it("FilmCard shows watched ribbon when watched is true", () => {
    const wrapper = mount(FilmCard, {
      props: { film: filmSample, watched: true, rating: 5 },
    });
    expect(wrapper.find(".watched-ribbon").text()).toBe("Assistido");
    expect(wrapper.find(".btn-watch").text()).toContain("Assistido ✓");
  });

  it("StudioHeader hides average rating pill when averageRating is 0", () => {
    const wrapper = mount(StudioHeader, {
      props: { activeTab: "all", totalFilms: 22, watchedCount: 0, averageRating: 0 },
    });
    expect(wrapper.find(".kpi-star").exists()).toBe(false);
  });

  it("FilmFilters hides reset button when all filters are at defaults", () => {
    const wrapper = mount(FilmFilters, {
      props: {
        search: "",
        director: "",
        decade: "all",
        sortBy: "rt-desc",
        directors: ["Hayao Miyazaki"],
      },
    });
    expect(wrapper.find(".reset-btn").exists()).toBe(false);
  });
  it("FilmDetailModal closes on Escape key and emits toggle-watched and rate", async () => {
    const { default: FilmDetailModal } = await import("./components/FilmDetailModal.vue");
    const wrapper = mount(FilmDetailModal, {
      props: {
        film: filmSample,
        watched: false,
        rating: 0,
        people: [{ id: "p1", name: "Mei Kusakabe", gender: "Female", age: "4", films: [] }],
        locations: [{ id: "l1", name: "Casa no Campo", climate: "Temperate", terrain: "Forest", films: [] }],
      },
    });

    expect(wrapper.text()).toContain("Mei Kusakabe");
    expect(wrapper.text()).toContain("Casa no Campo");

    await wrapper.find(".btn-watch").trigger("click");
    expect(wrapper.emitted("toggle-watched")?.[0]).toEqual(["totoro"]);

    await wrapper.findAll(".star-btn")[4].trigger("click");
    expect(wrapper.emitted("rate")?.[0]).toEqual(["totoro", 5]);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(wrapper.emitted("close")).toHaveLength(1);
    wrapper.unmount();
  });

  it("FilmDetailModal closes when clicking the backdrop", async () => {
    const { default: FilmDetailModal } = await import("./components/FilmDetailModal.vue");
    const wrapper = mount(FilmDetailModal, {
      props: {
        film: filmSample,
        watched: true,
        rating: 5,
        people: [],
        locations: [],
      },
    });

    await wrapper.find(".modal-backdrop").trigger("click");
    expect(wrapper.emitted("close")).toHaveLength(1);
    wrapper.unmount();
  });
});
