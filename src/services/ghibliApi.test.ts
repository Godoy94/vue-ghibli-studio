import { afterEach, describe, expect, it, vi } from "vitest";
import {
  extractDirectors,
  fetchGhibliCatalog,
  filterAndSortFilms,
  formatRuntime,
  getFilmLocations,
  getFilmPeople,
  matchesDecade,
  normalizeFilm,
  normalizeLocation,
  normalizePerson,
} from "./ghibliApi";
import type { GhibliFilm } from "../types/ghibli";

const sampleFilms: GhibliFilm[] = [
  {
    id: "f1",
    title: "Castle in the Sky",
    originalTitle: "天空の城ラピュタ",
    originalTitleRomanised: "Tenkū no shiro Rapyuta",
    image: "https://img/f1.jpg",
    movieBanner: "https://img/f1-b.jpg",
    description: "Sheeta e Pazu buscam Laputa.",
    director: "Hayao Miyazaki",
    producer: "Isao Takahata",
    releaseYear: 1986,
    runningTime: 124,
    rtScore: 95,
    url: "https://ghibliapi.vercel.app/films/f1",
  },
  {
    id: "f2",
    title: "Grave of the Fireflies",
    originalTitle: "火垂るの墓",
    originalTitleRomanised: "Hotaru no haka",
    image: "https://img/f2.jpg",
    movieBanner: "https://img/f2-b.jpg",
    description: "Seita e Setsuko durante a guerra.",
    director: "Isao Takahata",
    producer: "Toru Hara",
    releaseYear: 1988,
    runningTime: 89,
    rtScore: 97,
    url: "https://ghibliapi.vercel.app/films/f2",
  },
  {
    id: "f3",
    title: "Spirited Away",
    originalTitle: "千と千尋の神隠し",
    originalTitleRomanised: "Sen to Chihiro",
    image: "https://img/f3.jpg",
    movieBanner: "https://img/f3-b.jpg",
    description: "Chihiro entra no mundo dos espíritos.",
    director: "Hayao Miyazaki",
    producer: "Toshio Suzuki",
    releaseYear: 2001,
    runningTime: 125,
    rtScore: 97,
    url: "https://ghibliapi.vercel.app/films/f3",
  },
  {
    id: "f4",
    title: "The Wind Rises",
    originalTitle: "風立ちぬ",
    originalTitleRomanised: "Kaze tachinu",
    image: "https://img/f4.jpg",
    movieBanner: "https://img/f4-b.jpg",
    description: "Jiro sonha em projetar aviões.",
    director: "Hayao Miyazaki",
    producer: "Toshio Suzuki",
    releaseYear: 2013,
    runningTime: 126,
    rtScore: 89,
    url: "https://ghibliapi.vercel.app/films/f4",
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ghibliApi helpers", () => {
  it("normalizes film, person, and location objects and drops invalid rows", () => {
    const film = normalizeFilm({
      id: "abc",
      title: "  My Neighbor Totoro ",
      release_date: "1988",
      running_time: "86",
      rt_score: "93",
      image: "https://img/totoro.jpg",
    });
    expect(film?.title).toBe("My Neighbor Totoro");
    expect(film?.releaseYear).toBe(1988);
    expect(film?.rtScore).toBe(93);
    expect(film?.movieBanner).toBe("https://img/totoro.jpg");
    expect(normalizeFilm({ id: "only-id" })).toBeNull();

    expect(normalizePerson({ id: "p1", name: "Totoro", films: ["https://ghibliapi.vercel.app/films/abc"] })?.name).toBe("Totoro");
    expect(normalizePerson({ id: "p2" })).toBeNull();

    expect(normalizeLocation({ id: "l1", name: "Laputa", films: [] })?.name).toBe("Laputa");
    expect(normalizeLocation({ name: "No ID" })).toBeNull();
  });

  it("formats runtime in hours and minutes", () => {
    expect(formatRuntime(124)).toBe("2h 04min");
    expect(formatRuntime(45)).toBe("45 min");
    expect(formatRuntime(0)).toBe("Duração não informada");
  });

  it("matches decade filters accurately", () => {
    expect(matchesDecade(1986, "1980s")).toBe(true);
    expect(matchesDecade(1995, "1990s")).toBe(true);
    expect(matchesDecade(2001, "2000s")).toBe(true);
    expect(matchesDecade(2014, "2010s+")).toBe(true);
    expect(matchesDecade(1986, "2000s")).toBe(false);
    expect(matchesDecade(1986, "all")).toBe(true);
  });

  it("extracts unique sorted directors", () => {
    expect(extractDirectors(sampleFilms)).toEqual(["Hayao Miyazaki", "Isao Takahata"]);
  });

  it("filters by search, director, decade, and watched status", () => {
    expect(
      filterAndSortFilms(sampleFilms, {
        search: "Chihiro",
        director: "",
        decade: "all",
        sortBy: "rt-desc",
      }).map((f) => f.id),
    ).toEqual(["f3"]);

    expect(
      filterAndSortFilms(sampleFilms, {
        search: "",
        director: "Isao Takahata",
        decade: "1980s",
        sortBy: "rt-desc",
      }).map((f) => f.id),
    ).toEqual(["f2"]);

    expect(
      filterAndSortFilms(sampleFilms, {
        search: "",
        director: "",
        decade: "all",
        sortBy: "rt-desc",
        onlyWatched: true,
        watchedIds: new Set(["f1", "f4"]),
      }).map((f) => f.id),
    ).toEqual(["f1", "f4"]);
  });

  it("sorts by RT score, release year, and runtime", () => {
    expect(
      filterAndSortFilms(sampleFilms, {
        search: "",
        director: "",
        decade: "all",
        sortBy: "rt-asc",
      })[0].id,
    ).toBe("f4");

    expect(
      filterAndSortFilms(sampleFilms, {
        search: "",
        director: "",
        decade: "all",
        sortBy: "year-desc",
      })[0].id,
    ).toBe("f4");

    expect(
      filterAndSortFilms(sampleFilms, {
        search: "",
        director: "",
        decade: "all",
        sortBy: "year-asc",
      })[0].id,
    ).toBe("f1");

    expect(
      filterAndSortFilms(sampleFilms, {
        search: "",
        director: "",
        decade: "all",
        sortBy: "runtime-desc",
      })[0].id,
    ).toBe("f4");
  });

  it("links people and locations to their film", () => {
    const people = [
      { id: "p1", name: "Pazu", gender: "Male", age: "13", films: ["https://ghibliapi.vercel.app/films/f1"] },
      { id: "p2", name: "Chihiro", gender: "Female", age: "10", films: ["https://ghibliapi.vercel.app/films/f3"] },
    ];
    const locations = [
      { id: "l1", name: "Laputa", climate: "Mild", terrain: "Sky", films: ["https://ghibliapi.vercel.app/films/f1"] },
    ];

    expect(getFilmPeople(sampleFilms[0], people).map((p) => p.name)).toEqual(["Pazu"]);
    expect(getFilmLocations(sampleFilms[0], locations).map((l) => l.name)).toEqual(["Laputa"]);
  });

  it("fetches /films, /people, and /locations and gracefully handles secondary endpoint failure", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/films")) {
        return {
          ok: true,
          json: async () => [
            { id: "f1", title: "Castle in the Sky", release_date: "1986", running_time: "124", rt_score: "95" },
          ],
        } as Response;
      }
      if (url.endsWith("/people")) {
        return {
          ok: true,
          json: async () => [{ id: "p1", name: "Sheeta", films: ["https://ghibliapi.vercel.app/films/f1"] }],
        } as Response;
      }
      return { ok: false, status: 500 } as Response;
    });

    const catalog = await fetchGhibliCatalog();
    expect(catalog.films).toHaveLength(1);
    expect(catalog.people).toHaveLength(1);
    expect(catalog.locations).toEqual([]);
  });

  it("throws descriptive error when /films fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false, status: 503 } as Response);
    await expect(fetchGhibliCatalog()).rejects.toThrow("HTTP 503");
  });
});
