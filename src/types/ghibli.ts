export interface GhibliFilm {
  id: string;
  title: string;
  originalTitle: string;
  originalTitleRomanised: string;
  image: string;
  movieBanner: string;
  description: string;
  director: string;
  producer: string;
  releaseYear: number;
  runningTime: number;
  rtScore: number;
  url: string;
}

export interface GhibliPerson {
  id: string;
  name: string;
  gender: string;
  age: string;
  films: string[];
}

export interface GhibliLocation {
  id: string;
  name: string;
  climate: string;
  terrain: string;
  films: string[];
}

export interface GhibliCatalog {
  films: GhibliFilm[];
  people: GhibliPerson[];
  locations: GhibliLocation[];
}

export type DecadeFilter = "all" | "1980s" | "1990s" | "2000s" | "2010s+";

export type SortOption =
  | "rt-desc"
  | "rt-asc"
  | "year-desc"
  | "year-asc"
  | "runtime-desc";

export interface FilmProgress {
  watched: boolean;
  rating: number;
}

export type TrackerMap = Record<string, FilmProgress>;
