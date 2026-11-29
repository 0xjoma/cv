import process from "node:process"

import { RESUME } from "../../data/resume.ts"
import {
  buildAllowedReposMap,
  mergeWithFallback,
  parseContributionCalendar,
  parseGraphQLContributions,
  parseRepoSlug,
  parseRestPublicRepo,
  parseSearchMergedPrs,
} from "./parse.ts"
import type {
  ContributedRepoConfig,
  ContributionCalendar,
  FallbackReason,
  FeaturedRepoConfig,
  GitHubShowcaseResult,
  OpenSourceContribution,
  PublicRepo,
} from "./types.ts"

const GITHUB_API_BASE = "https://api.github.com"
const GITHUB_GRAPHQL_URL = `${GITHUB_API_BASE}/graphql`
const DEFAULT_TIMEOUT_MS = 5_000
const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000
const FALLBACK_CACHE_TTL_MS = 60 * 1000

const GRAPHQL_SHOWCASE_QUERY = `
  query Showcase($login: String!, $prQuery: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
    search(query: $prQuery, type: ISSUE, first: 50) {
      nodes {
        ... on PullRequest {
          number
          title
          url
          mergedAt
          repository {
            nameWithOwner
            isPrivate
          }
        }
      }
    }
  }
`

type FetchJsonResult =
  | { readonly kind: "ok"; readonly data: unknown }
  | { readonly kind: "rate_limited" }
  | { readonly kind: "network" }

export type GitHubShowcaseConfig = {
  readonly githubUsername: string
  readonly featuredRepos: readonly FeaturedRepoConfig[]
  readonly contributedRepos: readonly ContributedRepoConfig[]
  readonly fallbackRepos: readonly PublicRepo[]
  readonly fallbackContributions: readonly OpenSourceContribution[]
}

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>

export type GitHubShowcaseClientOptions = {
  readonly config?: GitHubShowcaseConfig
  readonly fetchImpl?: FetchLike
  readonly getToken?: () => string | null
  readonly now?: () => number
  readonly timeoutMs?: number
  readonly cacheTtlMs?: number
}

export type GitHubShowcaseClient = {
  readonly getShowcase: () => Promise<GitHubShowcaseResult>
  readonly clearCache: () => void
}

function readEnvToken(): string | null {
  const raw = process.env.CV_GITHUB_PAT
  if (typeof raw !== "string") {
    return null
  }
  const trimmed = raw.trim()
  return trimmed.length > 0 ? trimmed : null
}

function buildHeaders(token: string | null, isGraphQL: boolean): Headers {
  const headers = new Headers({
    Accept: "application/vnd.github+json",
    "User-Agent": "0xjoma-cv",
    "X-GitHub-Api-Version": "2022-11-28",
  })

  if (token !== null) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  if (isGraphQL) {
    headers.set("Content-Type", "application/json")
  }

  return headers
}

function mergeFailureReasons(
  reasons: readonly (FallbackReason | null)[]
): FallbackReason | null {
  let hasNetwork = false
  for (const reason of reasons) {
    if (reason === "rate_limited") {
      return "rate_limited"
    }
    if (reason === "network") {
      hasNetwork = true
    }
  }
  return hasNetwork ? "network" : null
}

function hasGraphQLRateLimitError(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null) {
    return false
  }
  if (!("errors" in payload) || !Array.isArray(payload.errors)) {
    return false
  }

  return payload.errors.some((entry) => {
    if (typeof entry !== "object" || entry === null) {
      return false
    }
    const type = "type" in entry ? entry.type : undefined
    const message = "message" in entry ? entry.message : undefined
    return (
      type === "RATE_LIMITED" ||
      (typeof message === "string" && /rate.?limit/i.test(message))
    )
  })
}

async function fetchJson(
  fetchImpl: FetchLike,
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<FetchJsonResult> {
  try {
    const response = await fetchImpl(url, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    })

    if (response.status === 429) {
      return { kind: "rate_limited" }
    }

    if (response.status === 403) {
      const remaining = response.headers.get("x-ratelimit-remaining")
      const retryAfter = response.headers.get("retry-after")
      if (remaining === "0" || retryAfter !== null) {
        return { kind: "rate_limited" }
      }
      const body = await response.text().catch(() => "")
      if (body.length === 0 || /rate.?limit/i.test(body)) {
        return { kind: "rate_limited" }
      }
      return { kind: "network" }
    }

    if (!response.ok) {
      return { kind: "network" }
    }

    const data: unknown = await response.json()
    return { kind: "ok", data }
  } catch {
    return { kind: "network" }
  }
}

async function fetchPublicRepos(
  fetchImpl: FetchLike,
  featuredRepos: readonly FeaturedRepoConfig[],
  token: string | null,
  timeoutMs: number
): Promise<{
  readonly repos: PublicRepo[]
  readonly failureReason: FallbackReason | null
}> {
  const headers = buildHeaders(token, false)
  const outcomes = await Promise.all(
    featuredRepos.map(async (entry) => {
      const parsed = parseRepoSlug(entry.slug)
      if (parsed === null) {
        return { repo: null, reason: null }
      }

      const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}`
      const outcome = await fetchJson(
        fetchImpl,
        url,
        { method: "GET", headers },
        timeoutMs
      )

      if (outcome.kind !== "ok") {
        return { repo: null, reason: outcome.kind }
      }

      return {
        repo: parseRestPublicRepo(outcome.data, entry.note),
        reason: null,
      }
    })
  )

  const repos: PublicRepo[] = []
  const reasons: (FallbackReason | null)[] = []

  for (const outcome of outcomes) {
    if (outcome.repo !== null) {
      repos.push(outcome.repo)
    }
    reasons.push(outcome.reason)
  }

  return {
    repos,
    failureReason: mergeFailureReasons(reasons),
  }
}

async function fetchRestContributions(
  fetchImpl: FetchLike,
  username: string,
  contributedRepos: readonly ContributedRepoConfig[],
  allowedRepos: ReadonlyMap<string, Readonly<Record<number, string>>>,
  timeoutMs: number
): Promise<{
  readonly contributions: OpenSourceContribution[]
  readonly failureReason: FallbackReason | null
}> {
  const headers = buildHeaders(null, false)
  const outcomes = await Promise.all(
    contributedRepos.map(async (entry) => {
      const parsed = parseRepoSlug(entry.slug)
      if (parsed === null) {
        return { items: [], reason: null }
      }

      const query = `author:${encodeURIComponent(username)}+type:pr+is:merged+is:public+repo:${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}`
      const url = `${GITHUB_API_BASE}/search/issues?q=${query}`
      const outcome = await fetchJson(
        fetchImpl,
        url,
        { method: "GET", headers },
        timeoutMs
      )

      if (outcome.kind !== "ok") {
        return { items: [], reason: outcome.kind }
      }

      return {
        items: parseSearchMergedPrs(outcome.data, allowedRepos),
        reason: null,
      }
    })
  )

  const contributions: OpenSourceContribution[] = []
  const reasons: (FallbackReason | null)[] = []

  for (const outcome of outcomes) {
    contributions.push(...outcome.items)
    reasons.push(outcome.reason)
  }

  return {
    contributions,
    failureReason: mergeFailureReasons(reasons),
  }
}

async function fetchGraphQLShowcase(
  fetchImpl: FetchLike,
  username: string,
  contributedRepos: readonly ContributedRepoConfig[],
  allowedRepos: ReadonlyMap<string, Readonly<Record<number, string>>>,
  token: string,
  timeoutMs: number
): Promise<{
  readonly contributions: OpenSourceContribution[]
  readonly calendar: ContributionCalendar | null
  readonly failureReason: FallbackReason | null
}> {
  const repoQualifiers = contributedRepos
    .map((entry) => parseRepoSlug(entry.slug))
    .filter((parsed) => parsed !== null)
    .map((parsed) => `repo:${parsed.owner}/${parsed.name}`)
    .join(" ")

  const prQuery = [
    `author:${username}`,
    "is:pr",
    "is:merged",
    "is:public",
    repoQualifiers,
  ]
    .filter((part) => part.length > 0)
    .join(" ")

  const outcome = await fetchJson(
    fetchImpl,
    GITHUB_GRAPHQL_URL,
    {
      method: "POST",
      headers: buildHeaders(token, true),
      body: JSON.stringify({
        query: GRAPHQL_SHOWCASE_QUERY,
        variables: { login: username, prQuery },
      }),
    },
    timeoutMs
  )

  if (outcome.kind !== "ok") {
    return {
      contributions: [],
      calendar: null,
      failureReason: outcome.kind,
    }
  }

  const calendar = parseContributionCalendar(outcome.data)
  const contributions =
    contributedRepos.length > 0
      ? parseGraphQLContributions(outcome.data, allowedRepos)
      : []

  const failureReason = hasGraphQLRateLimitError(outcome.data)
    ? "rate_limited"
    : null

  return {
    contributions,
    calendar,
    failureReason,
  }
}

export function createGitHubShowcaseClient(
  options: GitHubShowcaseClientOptions = {}
): GitHubShowcaseClient {
  const config = options.config ?? RESUME
  const fetchImpl = options.fetchImpl ?? fetch
  const getToken = options.getToken ?? readEnvToken
  const now = options.now ?? (() => Date.now())
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const cacheTtlMs = options.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS

  let cached: {
    readonly value: GitHubShowcaseResult
    readonly expiresAt: number
  } | null = null
  let inFlight: Promise<GitHubShowcaseResult> | null = null

  async function loadShowcase(): Promise<GitHubShowcaseResult> {
    const fetchedAt = new Date(now()).toISOString()
    const allowedRepos = buildAllowedReposMap(config.contributedRepos)
    const featuredSlugs = config.featuredRepos.map((entry) => entry.slug)
    const token = getToken()

    if (token !== null) {
      const [reposResult, graphqlResult] = await Promise.all([
        fetchPublicRepos(fetchImpl, config.featuredRepos, token, timeoutMs),
        fetchGraphQLShowcase(
          fetchImpl,
          config.githubUsername,
          config.contributedRepos,
          allowedRepos,
          token,
          timeoutMs
        ),
      ])

      return mergeWithFallback({
        liveRepos: reposResult.repos,
        fallbackRepos: config.fallbackRepos,
        featuredSlugs,
        liveContributions: graphqlResult.contributions,
        fallbackContributions: config.fallbackContributions,
        calendar: graphqlResult.calendar,
        failureReason: mergeFailureReasons([
          reposResult.failureReason,
          graphqlResult.failureReason,
        ]),
        fetchedAt,
      })
    }

    const [reposResult, contributionsResult] = await Promise.all([
      fetchPublicRepos(fetchImpl, config.featuredRepos, null, timeoutMs),
      fetchRestContributions(
        fetchImpl,
        config.githubUsername,
        config.contributedRepos,
        allowedRepos,
        timeoutMs
      ),
    ])

    return mergeWithFallback({
      liveRepos: reposResult.repos,
      fallbackRepos: config.fallbackRepos,
      featuredSlugs,
      liveContributions: contributionsResult.contributions,
      fallbackContributions: config.fallbackContributions,
      calendar: null,
      failureReason: mergeFailureReasons([
        reposResult.failureReason,
        contributionsResult.failureReason,
      ]),
      fetchedAt,
    })
  }

  return {
    getShowcase(): Promise<GitHubShowcaseResult> {
      const currentTime = now()
      if (cached !== null && currentTime < cached.expiresAt) {
        return Promise.resolve(cached.value)
      }

      if (inFlight !== null) {
        return inFlight
      }

      const pending = loadShowcase()
        .then((result) => {
          const ttl =
            result.kind === "live"
              ? cacheTtlMs
              : Math.min(cacheTtlMs, FALLBACK_CACHE_TTL_MS)
          cached = {
            value: result,
            expiresAt: now() + ttl,
          }
          return result
        })
        .catch((): GitHubShowcaseResult => ({
          kind: "fallback",
          reason: "network",
          repos: config.fallbackRepos,
          contributions: config.fallbackContributions,
          calendar: null,
          fetchedAt: new Date(now()).toISOString(),
        }))
        .finally(() => {
          inFlight = null
        })

      inFlight = pending
      return pending
    },

    clearCache(): void {
      cached = null
      inFlight = null
    },
  }
}

const defaultGitHubShowcaseClient = createGitHubShowcaseClient()

export function getGitHubShowcaseData(): Promise<GitHubShowcaseResult> {
  return defaultGitHubShowcaseClient.getShowcase()
}
