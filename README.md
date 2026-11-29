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

## Cloudflare Workers deployment

This app deploys to Cloudflare Workers with `@cloudflare/vite-plugin` and `wrangler.jsonc`.

### Local build and preview

Run a production build and preview the Worker locally before you deploy.

```sh
bun run build
bun run preview
```

To deploy directly from your terminal, run `bun run deploy`.

### Connect the repository in Cloudflare Workers Builds

Follow these steps to deploy `0xjoma/cv` automatically from GitHub.

1. Open **Workers & Pages** in the Cloudflare dashboard.
2. Select **Create** and choose **Import a repository**.
3. Select `0xjoma/cv`.
4. Set the Worker name to `0xjoma-cv`.
5. Set the build command to `bun run build`.
6. Set the deploy command to `bunx wrangler deploy`.
7. Select **Create and deploy**.

### Set the GitHub token secret

Add `GITHUB_TOKEN` as a Worker secret so the deployed app can query the GitHub GraphQL API. Run this command from the repository root.

```sh
bunx wrangler secret put GITHUB_TOKEN
```

You can also add `GITHUB_TOKEN` as a secret under **Settings** and **Variables and Secrets** in the Cloudflare dashboard.

### Attach your custom domain and disconnect Vercel

Complete these steps after your domain transfer to Cloudflare finishes.

1. Open the `0xjoma-cv` Worker in the Cloudflare dashboard.
2. Open **Settings**, then select **Domains & Routes**.
3. Select **Add**, then select **Custom domain**.
4. Enter your domain and select **Add domain**.
5. Verify that `/` and `/feed` load on your custom domain over HTTPS.
6. Open the old project in Vercel and remove the custom domain.
7. Disconnect or delete the Vercel project.
