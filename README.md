# 0xjoma CV

This repository holds the CV and academic papers archive for Jomael Ortiz Perez (`@0xjoma`). It uses TanStack Start, React, Tailwind CSS, and shadcn/ui.

## Local development

Install dependencies and start the development server on `http://localhost:3000`.

```sh
bun install
bun run dev
```

## Edit CV and GitHub repositories

Edit `src/data/resume.ts` to update profile details, work history, education, and GitHub allowlists.

- `featuredRepos` lists the public repositories to hydrate; those linked via `work[].repoSlugs` appear under their **Work Experience** entry, and any remaining repositories appear under **Projects**.
- `contributedRepos` lists the public repositories queried for merged pull requests under **Open Source**.
- `fallbackRepos` and `fallbackContributions` provide static data when GitHub is unreachable or rate-limited.

Only explicitly public repositories and merged pull requests from those allowlists appear on `/`.

## Upload academic papers

Add PDFs to `public/papers/` and register their metadata in `src/data/papers.ts` so they appear on `/papers` and in the homepage preview on `/`.

- Save each PDF with a lowercase filename under `public/papers/<slug>.pdf`.
- Add a matching entry to `PAPERS` in `src/data/papers.ts` with `pdfPath: "/papers/<slug>.pdf"`, `venue`, `date` (`YYYY-MM-DD`), `authors`, `abstract`, and lowercase `tags`.
- Run `bun test` to verify every `pdfPath` resolves to a real PDF file under `public/papers/`.

## Optional GitHub token

Copy `.env.example` to `.env.local` and set `CV_GITHUB_PAT` to a read-only personal access token for public repositories. The token enables live 52-week coding activity tiles from GitHub GraphQL and raises API rate limits.

Without `CV_GITHUB_PAT`, featured public repositories and merged open-source pull requests still load from the public GitHub REST API with static fallback data, and the coding activity block stays hidden.

## Checks

Run these commands after editing routes, data, or styles.

```sh
bun run generate-routes
bun run typecheck
bun run lint
bun test
bun run build
bun run check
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

Add `CV_GITHUB_PAT` as a Worker secret so the deployed app can query the GitHub GraphQL API. Run this command from the repository root.

```sh
bunx wrangler secret put CV_GITHUB_PAT
```

You can also add `CV_GITHUB_PAT` as a secret under **Settings** and **Variables and Secrets** in the Cloudflare dashboard.

### Cut over `jomaelortizperez.com` and disconnect Vercel

`wrangler.jsonc` binds the Worker directly to `jomaelortizperez.com` as a Cloudflare Workers Custom Domain with `workers_dev` and `preview_urls` disabled so traffic enters only through your hardened zone. `www.jomaelortizperez.com` redirects to `https://jomaelortizperez.com` at the edge.

1. Remove the two legacy apex Vercel `A` records on `jomaelortizperez.com` in Cloudflare DNS right before your first Worker deploy so Cloudflare can attach the Custom Domain without a DNS record conflict.
2. Deploy the `0xjoma-cv` Worker from Cloudflare Workers Builds or by running `bun run deploy`.
3. Verify that `https://jomaelortizperez.com/`, `https://jomaelortizperez.com/papers`, and `https://www.jomaelortizperez.com/` respond with HTTPS and the zone security headers.
4. Once the Name.com registrar transfer completes, enable DNSSEC in the Cloudflare dashboard under **DNS** and **Settings**.
5. Open the old project in Vercel, remove `jomaelortizperez.com`, and disconnect or delete the Vercel project.
