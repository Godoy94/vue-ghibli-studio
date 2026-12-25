# Universo Ghibli

Vitrine interativa da filmografia do Studio Ghibli construída com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API) e **TypeScript**, consumindo a **Studio Ghibli API** (pública e sem necessidade de chave de API).

![Captura de tela do Universo Ghibli](docs/screenshot.png)

## Funcionalidades

- **Catálogo completo do Studio Ghibli** consumindo `/films`, `/people` e `/locations` da Studio Ghibli API.
- **Busca e filtros combinados**: pesquisa por título, título original, diretor ou sinopse, filtro por direção e chips de década (*Anos 1980*, *Anos 1990*, *Anos 2000*, *Anos 2010+*).
- **Ordenação flexível**: maior ou menor nota no Rotten Tomatoes, ano de lançamento (mais recentes ou antigos) e maior duração.
- **Modal de detalhes do filme** com banner, pôster, título original em japonês e romanizado, sinopse, direção, produção, duração formatada, personagens e locais relacionados.
- **Rastreador de Assistidos e Avaliação de 1 a 5 estrelas** persistido em `localStorage`, com aba dedicada *Assistidos*, contador de progresso e cálculo automático da nota média pessoal.
- **Tratamento completo de estados**: esqueletos de carregamento, erro com botão de nova tentativa e estado vazio orientativo.

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">`)
- **TypeScript 5.9** (modo estrito + `vue-tsc`)
- **Vite 8** + **`@vitejs/plugin-vue`**
- **Vitest 5** + **`@vue/test-utils`** + **jsdom** (31 testes unitários e de componente com `fetch` mockado)
- **Oxlint** (`--deny-warnings`)
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/
│   ├── FilmCard.vue
│   ├── FilmDetailModal.vue
│   ├── FilmFilters.vue
│   ├── StarRating.vue
│   └── StudioHeader.vue
├── composables/
│   └── useWatchTracker.ts
├── services/
│   └── ghibliApi.ts
├── types/
│   └── ghibli.ts
├── App.vue
├── main.ts
└── style.css
```

## Como executar localmente

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev

# Executar linter
npm run lint

# Executar testes unitários e de componente
npm test

# Gerar build de produção (vue-tsc + vite build)
npm run build
```

## API pública utilizada

- **Studio Ghibli API** — `https://ghibliapi.vercel.app/films`, `/people` e `/locations` (gratuita e sem necessidade de API key).
