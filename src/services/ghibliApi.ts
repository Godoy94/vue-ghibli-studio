import type {
  DecadeFilter,
  GhibliCatalog,
  GhibliFilm,
  GhibliLocation,
  GhibliPerson,
  SortOption,
} from "../types/ghibli";

const GHIBLI_BASE = "https://ghibliapi.vercel.app";

interface RawGhibliFilm {
  id?: string;
  title?: string;
  original_title?: string;
  original_title_romanised?: string;
  image?: string;
  movie_banner?: string;
  description?: string;
  director?: string;
  producer?: string;
  release_date?: string;
  running_time?: string;
  rt_score?: string;
  url?: string;
}

interface RawGhibliPerson {
  id?: string;
  name?: string;
  gender?: string;
  age?: string;
  films?: string[];
}

interface RawGhibliLocation {
  id?: string;
  name?: string;
  climate?: string;
  terrain?: string;
  films?: string[];
}

export function normalizeFilm(raw: RawGhibliFilm): GhibliFilm | null {
  if (!raw.id || !raw.title) return null;
  const releaseYear = Number.parseInt(raw.release_date ?? "0", 10) || 0;
  const runningTime = Number.parseInt(raw.running_time ?? "0", 10) || 0;
  const rtScore = Number.parseInt(raw.rt_score ?? "0", 10) || 0;

  return {
    id: raw.id,
    title: raw.title.trim(),
    originalTitle: raw.original_title?.trim() ?? "",
    originalTitleRomanised: raw.original_title_romanised?.trim() ?? "",
    image: raw.image?.trim() ?? "",
    movieBanner: raw.movie_banner?.trim() || raw.image?.trim() || "",
    description: raw.description?.trim() || "Sinopse não disponível.",
    director: raw.director?.trim() || "Studio Ghibli",
    producer: raw.producer?.trim() || "Studio Ghibli",
    releaseYear,
    runningTime,
    rtScore,
    url: raw.url?.trim() || `${GHIBLI_BASE}/films/${raw.id}`,
  };
}

export function normalizePerson(raw: RawGhibliPerson): GhibliPerson | null {
  if (!raw.id || !raw.name) return null;
  return {
    id: raw.id,
    name: raw.name.trim(),
    gender: raw.gender?.trim() || "Não informado",
    age: raw.age?.trim() || "N/A",
    films: Array.isArray(raw.films) ? raw.films : [],
  };
}

export function normalizeLocation(raw: RawGhibliLocation): GhibliLocation | null {
  if (!raw.id || !raw.name) return null;
  return {
    id: raw.id,
    name: raw.name.trim(),
    climate: raw.climate?.trim() || "Não informado",
    terrain: raw.terrain?.trim() || "Não informado",
    films: Array.isArray(raw.films) ? raw.films : [],
  };
}

export function formatRuntime(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "Duração não informada";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} min`;
  return `${hours}h ${String(mins).padStart(2, "0")}min`;
}

export function matchesDecade(year: number, decade: DecadeFilter): boolean {
  switch (decade) {
    case "1980s":
      return year >= 1980 && year <= 1989;
    case "1990s":
      return year >= 1990 && year <= 1999;
    case "2000s":
      return year >= 2000 && year <= 2009;
    case "2010s+":
      return year >= 2010;
    default:
      return true;
  }
}

export function extractDirectors(films: GhibliFilm[]): string[] {
  return Array.from(new Set(films.map((film) => film.director))).sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
}

export function filterAndSortFilms(
  films: GhibliFilm[],
  options: {
    search: string;
    director: string;
    decade: DecadeFilter;
    sortBy: SortOption;
    onlyWatched?: boolean;
    watchedIds?: Set<string>;
  },
): GhibliFilm[] {
  const query = options.search.trim().toLowerCase();

  const filtered = films.filter((film) => {
    if (options.onlyWatched && !options.watchedIds?.has(film.id)) {
      return false;
    }
    if (options.director && film.director !== options.director) {
      return false;
    }
    if (!matchesDecade(film.releaseYear, options.decade)) {
      return false;
    }
    if (query) {
      const haystack = [
        film.title,
        film.originalTitle,
        film.originalTitleRomanised,
        film.director,
        film.description,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (options.sortBy) {
      case "rt-asc":
        return a.rtScore - b.rtScore || a.title.localeCompare(b.title);
      case "year-desc":
        return b.releaseYear - a.releaseYear || b.rtScore - a.rtScore;
      case "year-asc":
        return a.releaseYear - b.releaseYear || b.rtScore - a.rtScore;
      case "runtime-desc":
        return b.runningTime - a.runningTime || b.rtScore - a.rtScore;
      case "rt-desc":
      default:
        return b.rtScore - a.rtScore || b.releaseYear - a.releaseYear;
    }
  });
}

export function getFilmPeople(film: GhibliFilm, people: GhibliPerson[]): GhibliPerson[] {
  return people.filter((person) =>
    person.films.some((url) => url.endsWith(`/${film.id}`) || url === film.url),
  );
}

export function getFilmLocations(
  film: GhibliFilm,
  locations: GhibliLocation[],
): GhibliLocation[] {
  return locations.filter((loc) =>
    loc.films.some((url) => url.endsWith(`/${film.id}`) || url === film.url),
  );
}

async function safeFetchList<T>(url: string, signal?: AbortSignal): Promise<T[]> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data: unknown = await res.json();
    return Array.isArray(data) ? (data as T[]) : [];
  } catch {
    return [];
  }
}

export async function fetchGhibliCatalog(signal?: AbortSignal): Promise<GhibliCatalog> {
  const filmsResponse = await fetch(`${GHIBLI_BASE}/films`, { signal });
  if (!filmsResponse.ok) {
    throw new Error(`Erro ao consultar a Studio Ghibli API (HTTP ${filmsResponse.status}).`);
  }

  const rawFilms = (await filmsResponse.json()) as RawGhibliFilm[];
  const films = (Array.isArray(rawFilms) ? rawFilms : [])
    .map(normalizeFilm)
    .filter((film): film is GhibliFilm => film !== null);

  const [rawPeople, rawLocations] = await Promise.all([
    safeFetchList<RawGhibliPerson>(`${GHIBLI_BASE}/people`, signal),
    safeFetchList<RawGhibliLocation>(`${GHIBLI_BASE}/locations`, signal),
  ]);

  const people = rawPeople
    .map(normalizePerson)
    .filter((person): person is GhibliPerson => person !== null);

  const locations = rawLocations
    .map(normalizeLocation)
    .filter((loc): loc is GhibliLocation => loc !== null);

  return { films, people, locations };
}
