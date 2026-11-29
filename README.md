# 0xjoma CV

This repository holds the CV and curated reading feed for Jomael Ortiz Perez (`@0xjoma`). It uses TanStack Start, React, Tailwind CSS, and shadcn/ui.

## Local development

Install dependencies and start the development server on `http://localhost:3000`.

```sh
bun install
bun run dev
```

You can also run the app with npm.

```sh
npm install
npm run dev
```

## Edit CV and GitHub repositories

Edit `src/data/resume.ts` to update profile details, work history, education, skills, and GitHub allowlists.

- `featuredRepos` lists the public repositories shown under **Projects**.
- `contributedRepos` lists the public repositories queried for merged pull requests under **Open Source**.
- `fallbackRepos` and `fallbackContributions` provide static data when GitHub is unreachable or rate-limited.

Only explicitly public repositories and merged pull requests from those allowlists appear on `/`.

## Edit the reading and X feed

Edit `src/data/feed.ts` to add or update entries shown on `/feed`.

- Set `kind` to `"x"` for X posts with a `handle`.
- Set `kind` to `"article"` for articles or books with a `publication`.
- Add lowercase strings to `tags` to filter entries on `/feed`.

## Optional GitHub token

Copy `.env.example` to `.env` and set `GITHUB_TOKEN` to a read-only personal access token. The token enables live 52-week coding activity tiles from GitHub GraphQL and raises API rate limits.

Without `GITHUB_TOKEN`, featured public repositories and merged open-source pull requests still load from the public GitHub REST API with static fallback data.

## Checks

Run these commands after editing routes, data, or styles.

```sh
bun run generate-routes
bun run typecheck
bun run lint
bun run test
bun run build
```
