import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { TRACKER_STORAGE_KEY } from "./composables/useWatchTracker";

const rawFilmsFixture = [
  {
    id: "f-laputa",
    title: "Castle in the Sky",
    original_title: "天空の城ラピュタ",
    original_title_romanised: "Tenkū no shiro Rapyuta",
    image: "https://img/laputa.jpg",
    movie_banner: "https://img/laputa-banner.jpg",
    description: "Aventura aérea em busca de Laputa.",
    director: "Hayao Miyazaki",
    producer: "Isao Takahata",
    release_date: "1986",
    running_time: "124",
    rt_score: "95",
    url: "https://ghibliapi.vercel.app/films/f-laputa",
  },
  {
    id: "f-spirited",
    title: "Spirited Away",
    original_title: "千と千尋の神隠し",
    original_title_romanised: "Sen to Chihiro",
    image: "https://img/spirited.jpg",
    movie_banner: "https://img/spirited-banner.jpg",
    description: "Chihiro entra em uma casa de banhos mágica.",
    director: "Hayao Miyazaki",
    producer: "Toshio Suzuki",
    release_date: "2001",
    running_time: "125",
    rt_score: "97",
    url: "https://ghibliapi.vercel.app/films/f-spirited",
  },
  {
    id: "f-kaguya",
    title: "The Tale of the Princess Kaguya",
    original_title: "かぐや姫の物語",
    original_title_romanised: "Kaguya-hime no monogatari",
    image: "https://img/kaguya.jpg",
    movie_banner: "https://img/kaguya-banner.jpg",
    description: "Conto tradicional japonês em aquarela.",
    director: "Isao Takahata",
    producer: "Yoshiaki Nishimura",
    release_date: "2013",
    running_time: "137",
    rt_score: "100",
    url: "https://ghibliapi.vercel.app/films/f-kaguya",
  },
];

const rawPeopleFixture = [
  {
    id: "p1",
    name: "Chihiro Ogino",
    gender: "Female",
    age: "10",
    films: ["https://ghibliapi.vercel.app/films/f-spirited"],
  },
];

const rawLocationsFixture = [
  {
    id: "l1",
    name: "Bathhouse",
    climate: "Temperate",
    terrain: "Building",
    films: ["https://ghibliapi.vercel.app/films/f-spirited"],
  },
];

function mockGhibliSuccess() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/films")) {
      return { ok: true, json: async () => rawFilmsFixture } as Response;
    }
    if (url.endsWith("/people")) {
      return { ok: true, json: async () => rawPeopleFixture } as Response;
    }
    if (url.endsWith("/locations")) {
      return { ok: true, json: async () => rawLocationsFixture } as Response;
    }
    return { ok: false, status: 404 } as Response;
  });
}

describe("App.vue — Universo Ghibli", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows loading skeletons and renders films sorted by RT score desc", async () => {
    let resolveFilms!: (val: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.endsWith("/films")) {
        return new Promise<Response>((resolve) => {
          resolveFilms = resolve;
        });
      }
      return Promise.resolve({ ok: true, json: async () => [] } as Response);
    });

    const wrapper = mount(App);
    expect(wrapper.find('[aria-label="Carregando filmes do Studio Ghibli"]').exists()).toBe(true);

    resolveFilms({ ok: true, json: async () => rawFilmsFixture } as Response);
    await flushPromises();

    const titles = wrapper.findAll(".film-title").map((el) => el.text());
    expect(titles).toEqual([
      "The Tale of the Princess Kaguya",
      "Spirited Away",
      "Castle in the Sky",
    ]);
  });

  it("filters films by search query", async () => {
    mockGhibliSuccess();
    const wrapper = mount(App);
    await flushPromises();

    await wrapper.find("#ghibli-search").setValue("Laputa");
    expect(wrapper.findAll(".film-card")).toHaveLength(1);
    expect(wrapper.text()).toContain("Castle in the Sky");
  });

  it("filters films by director and decade", async () => {
    mockGhibliSuccess();
    const wrapper = mount(App);
    await flushPromises();

    await wrapper.find("#ghibli-director").setValue("Isao Takahata");
    expect(wrapper.findAll(".film-card")).toHaveLength(1);
    expect(wrapper.text()).toContain("The Tale of the Princess Kaguya");

    await wrapper.find(".reset-btn").trigger("click");
    expect(wrapper.findAll(".film-card")).toHaveLength(3);

    const decade80s = wrapper.findAll(".decade-chip").find((b) => b.text() === "Anos 1980");
    await decade80s?.trigger("click");
    expect(wrapper.findAll(".film-card")).toHaveLength(1);
    expect(wrapper.text()).toContain("Castle in the Sky");
  });

  it("sorts films by release year ascending", async () => {
    mockGhibliSuccess();
    const wrapper = mount(App);
    await flushPromises();

    await wrapper.find("#ghibli-sort").setValue("year-asc");
    const titles = wrapper.findAll(".film-title").map((el) => el.text());
    expect(titles[0]).toBe("Castle in the Sky");
    expect(titles[2]).toBe("The Tale of the Princess Kaguya");
  });

  it("shows error state on API failure and retries successfully", async () => {
    let attempts = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/films")) {
        attempts += 1;
        if (attempts === 1) return { ok: false, status: 500 } as Response;
        return { ok: true, json: async () => rawFilmsFixture } as Response;
      }
      return { ok: true, json: async () => [] } as Response;
    });

    const wrapper = mount(App);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain("HTTP 500");
    await wrapper.find('[role="alert"] button').trigger("click");
    await flushPromises();

    expect(wrapper.findAll(".film-card")).toHaveLength(3);
  });

  it("shows empty state when no film matches filters and resets", async () => {
    mockGhibliSuccess();
    const wrapper = mount(App);
    await flushPromises();

    await wrapper.find("#ghibli-search").setValue("FilmeInexistenteXYZ");
    expect(wrapper.find('[role="status"]').text()).toContain("Nenhum filme encontrado");

    await wrapper.find('[role="status"] button').trigger("click");
    expect(wrapper.findAll(".film-card")).toHaveLength(3);
  });

  it("opens detail modal with banner, synopsis, people, and locations, and closes", async () => {
    mockGhibliSuccess();
    const wrapper = mount(App);
    await flushPromises();

    const spiritedCard = wrapper.findAll(".film-card").find((c) => c.text().includes("Spirited Away"));
    await spiritedCard?.find(".poster-btn").trigger("click");

    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);
    expect(dialog.text()).toContain("Chihiro Ogino");
    expect(dialog.text()).toContain("Bathhouse");
    expect(dialog.text()).toContain("2h 05min");

    await dialog.find(".dialog-close").trigger("click");
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it("tracks watched status and 5-star ratings in localStorage and filters Assistidos tab", async () => {
    mockGhibliSuccess();
    const wrapper = mount(App);
    await flushPromises();

    const firstCard = wrapper.findAll(".film-card")[0];
    const fiveStarBtn = firstCard.findAll(".star-btn")[4];
    await fiveStarBtn.trigger("click");
    await flushPromises();

    expect(wrapper.text()).toContain("1/3 assistidos");
    expect(wrapper.text()).toContain("Média ★ 5.0");
    expect(window.localStorage.getItem(TRACKER_STORAGE_KEY)).toContain('"rating":5');

    const watchedTab = wrapper.findAll(".tab-btn").find((b) => b.text().includes("Assistidos"));
    await watchedTab?.trigger("click");
    expect(wrapper.findAll(".film-card")).toHaveLength(1);

    await wrapper.find(".btn-danger").trigger("click");
    expect(wrapper.text()).toContain("Nenhum filme marcado como assistido");
  });
});
