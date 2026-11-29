import type {
  ContributedRepoConfig,
  ContributionCalendar,
  ContributionDay,
  ContributionLevel,
  ContributionWeek,
  FallbackReason,
  GitHubShowcaseResult,
  OpenSourceContribution,
  ParsedRepoSlug,
  PublicRepo,
  RepoSlug,
} from "./types.ts"

const OWNER_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/
const REPO_PATTERN = /^[A-Za-z0-9._-]{1,100}$/
const REPOSITORY_API_PATH_PATTERN = /^\/repos\/([^/]+)\/([^/]+)\/?$/
const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_MS = 86_400_000

const CONTRIBUTION_LEVEL_MAP: Readonly<Record<string, ContributionLevel>> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") {
    return false
  }

  try {
    const parsed = new URL(value)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
  } catch {
    return false
  }
}

function parseIsoTimestamp(value: unknown): string | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    return null
  }

  return Number.isNaN(Date.parse(value)) ? null : value
}

function parseCalendarDateUtc(value: unknown): number | null {
  if (typeof value !== "string") {
    return null
  }

  const match = CALENDAR_DATE_PATTERN.exec(value)
  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utcMs = Date.UTC(year, month - 1, day)
  const check = new Date(utcMs)

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null
  }

  return utcMs
}

function formatRepoSlug(parsed: ParsedRepoSlug): RepoSlug {
  return `${parsed.owner}/${parsed.name}`
}

function normalizeAllowedRepos(
  allowedRepos: ReadonlyMap<string, Readonly<Record<number, string>>>
): Map<string, Readonly<Record<number, string>>> {
  const normalized = new Map<string, Readonly<Record<number, string>>>()
  for (const [slug, summaries] of allowedRepos.entries()) {
    normalized.set(slug.toLowerCase(), summaries)
  }
  return normalized
}

function extractRepoFromApiUrl(rawUrl: unknown): ParsedRepoSlug | null {
  if (typeof rawUrl !== "string") {
    return null
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(rawUrl)
  } catch {
    return null
  }

  if (parsedUrl.protocol !== "https:") {
    return null
  }

  const match = REPOSITORY_API_PATH_PATTERN.exec(parsedUrl.pathname)
  if (!match) {
    return null
  }

  return parseRepoSlug(`${match[1]}/${match[2]}`)
}

function compareContributionsNewestFirst(
  left: OpenSourceContribution,
  right: OpenSourceContribution
): number {
  const diff = Date.parse(right.mergedAt) - Date.parse(left.mergedAt)
  if (diff !== 0) {
    return diff
  }
  return left.id.localeCompare(right.id)
}

function unwrapGraphQLSearchNodes(raw: unknown): readonly unknown[] | null {
  if (!isRecord(raw)) {
    return null
  }

  const root = isRecord(raw.data) ? raw.data : raw
  const search = isRecord(root.search) ? root.search : root
  return Array.isArray(search.nodes) ? search.nodes : null
}

function unwrapContributionCalendar(
  raw: unknown
): Record<string, unknown> | null {
  if (!isRecord(raw)) {
    return null
  }

  if (Array.isArray(raw.weeks)) {
    return raw
  }

  const afterData = isRecord(raw.data) ? raw.data : raw
  const afterUser = isRecord(afterData.user) ? afterData.user : afterData
  const afterCollection = isRecord(afterUser.contributionsCollection)
    ? afterUser.contributionsCollection
    : afterUser
  const calendar = isRecord(afterCollection.contributionCalendar)
    ? afterCollection.contributionCalendar
    : afterCollection

  return Array.isArray(calendar.weeks) ? calendar : null
}

export function buildAllowedReposMap(
  entries: readonly ContributedRepoConfig[]
): ReadonlyMap<string, Readonly<Record<number, string>>> {
  const map = new Map<string, Readonly<Record<number, string>>>()
  for (const entry of entries) {
    map.set(entry.slug.toLowerCase(), entry.summaries ?? {})
  }
  return map
}

export function parseRepoSlug(input: string): ParsedRepoSlug | null {
  const parts = input.split("/")
  if (parts.length !== 2) {
    return null
  }

  const owner = parts[0]
  const name = parts[1]

  if (
    !OWNER_PATTERN.test(owner) ||
    !REPO_PATTERN.test(name) ||
    name === "." ||
    name === ".."
  ) {
    return null
  }

  return { owner, name }
}

export function parseRestPublicRepo(
  raw: unknown,
  note?: string
): PublicRepo | null {
  if (!isRecord(raw)) {
    return null
  }

  if (raw.private !== false) {
    return null
  }

  if (typeof raw.visibility === "string" && raw.visibility !== "public") {
    return null
  }

  let parsedSlug: ParsedRepoSlug | null = null
  if (typeof raw.full_name === "string") {
    parsedSlug = parseRepoSlug(raw.full_name)
  }
  if (
    parsedSlug === null &&
    isRecord(raw.owner) &&
    typeof raw.owner.login === "string" &&
    typeof raw.name === "string"
  ) {
    parsedSlug = parseRepoSlug(`${raw.owner.login}/${raw.name}`)
  }

  if (parsedSlug === null || !isHttpUrl(raw.html_url)) {
    return null
  }

  const description =
    typeof raw.description === "string" ? raw.description.trim() : ""
  const homepageUrl = isHttpUrl(raw.homepage) ? raw.homepage : null
  const language =
    typeof raw.language === "string" && raw.language.trim().length > 0
      ? raw.language.trim()
      : null
  const stars =
    typeof raw.stargazers_count === "number" &&
    Number.isFinite(raw.stargazers_count) &&
    raw.stargazers_count >= 0
      ? Math.floor(raw.stargazers_count)
      : 0
  const pushedAt = parseIsoTimestamp(raw.pushed_at)
  const topics: string[] = []
  if (Array.isArray(raw.topics)) {
    for (const topic of raw.topics) {
      if (typeof topic === "string" && topic.trim().length > 0) {
        topics.push(topic.trim())
      }
    }
  }

  const trimmedNote = note?.trim()
  const baseRepo: PublicRepo = {
    slug: formatRepoSlug(parsedSlug),
    name: parsedSlug.name,
    owner: parsedSlug.owner,
    description,
    url: raw.html_url,
    homepageUrl,
    language,
    stars,
    pushedAt,
    topics,
  }

  return trimmedNote && trimmedNote.length > 0
    ? { ...baseRepo, note: trimmedNote }
    : baseRepo
}

export function parseSearchMergedPrs(
  raw: unknown,
  allowedRepos: ReadonlyMap<string, Readonly<Record<number, string>>>
): OpenSourceContribution[] {
  if (!isRecord(raw) || !Array.isArray(raw.items)) {
    return []
  }

  const normalizedAllowed = normalizeAllowedRepos(allowedRepos)
  const seen = new Set<string>()
  const contributions: OpenSourceContribution[] = []

  for (const item of raw.items) {
    if (!isRecord(item)) {
      continue
    }

    const parsedSlug = extractRepoFromApiUrl(item.repository_url)
    if (parsedSlug === null) {
      continue
    }

    const repo = formatRepoSlug(parsedSlug)
    const summaries = normalizedAllowed.get(repo.toLowerCase())
    if (summaries === undefined) {
      continue
    }

    if (!isRecord(item.pull_request)) {
      continue
    }

    const mergedAt = parseIsoTimestamp(item.pull_request.merged_at)
    if (mergedAt === null) {
      continue
    }

    if (
      typeof item.number !== "number" ||
      !Number.isInteger(item.number) ||
      item.number <= 0
    ) {
      continue
    }

    if (typeof item.title !== "string" || item.title.trim().length === 0) {
      continue
    }

    if (!isHttpUrl(item.html_url)) {
      continue
    }

    const id = `${repo}#${item.number}`
    const dedupeKey = id.toLowerCase()
    if (seen.has(dedupeKey)) {
      continue
    }
    seen.add(dedupeKey)

    const rawSummary = summaries[item.number]
    const trimmedSummary =
      typeof rawSummary === "string" ? rawSummary.trim() : ""

    const baseContribution: OpenSourceContribution = {
      id,
      repo,
      number: item.number,
      title: item.title.trim(),
      url: item.html_url,
      mergedAt,
    }

    contributions.push(
      trimmedSummary.length > 0
        ? { ...baseContribution, summary: trimmedSummary }
        : baseContribution
    )
  }

  return contributions.sort(compareContributionsNewestFirst)
}

export function parseGraphQLContributions(
  raw: unknown,
  allowedRepos: ReadonlyMap<string, Readonly<Record<number, string>>>
): OpenSourceContribution[] {
  const nodes = unwrapGraphQLSearchNodes(raw)
  if (nodes === null) {
    return []
  }

  const normalizedAllowed = normalizeAllowedRepos(allowedRepos)
  const seen = new Set<string>()
  const contributions: OpenSourceContribution[] = []

  for (const node of nodes) {
    if (!isRecord(node) || !isRecord(node.repository)) {
      continue
    }

    const repository = node.repository
    if (repository.isPrivate !== false) {
      continue
    }

    let parsedSlug: ParsedRepoSlug | null = null
    if (typeof repository.nameWithOwner === "string") {
      parsedSlug = parseRepoSlug(repository.nameWithOwner)
    }
    if (
      parsedSlug === null &&
      isRecord(repository.owner) &&
      typeof repository.owner.login === "string" &&
      typeof repository.name === "string"
    ) {
      parsedSlug = parseRepoSlug(`${repository.owner.login}/${repository.name}`)
    }

    if (parsedSlug === null) {
      continue
    }

    const repo = formatRepoSlug(parsedSlug)
    const summaries = normalizedAllowed.get(repo.toLowerCase())
    if (summaries === undefined) {
      continue
    }

    const mergedAt = parseIsoTimestamp(node.mergedAt)
    if (mergedAt === null) {
      continue
    }

    if (
      typeof node.number !== "number" ||
      !Number.isInteger(node.number) ||
      node.number <= 0
    ) {
      continue
    }

    if (typeof node.title !== "string" || node.title.trim().length === 0) {
      continue
    }

    if (!isHttpUrl(node.url)) {
      continue
    }

    const id = `${repo}#${node.number}`
    const dedupeKey = id.toLowerCase()
    if (seen.has(dedupeKey)) {
      continue
    }
    seen.add(dedupeKey)

    const rawSummary = summaries[node.number]
    const trimmedSummary =
      typeof rawSummary === "string" ? rawSummary.trim() : ""

    const baseContribution: OpenSourceContribution = {
      id,
      repo,
      number: node.number,
      title: node.title.trim(),
      url: node.url,
      mergedAt,
    }

    contributions.push(
      trimmedSummary.length > 0
        ? { ...baseContribution, summary: trimmedSummary }
        : baseContribution
    )
  }

  return contributions.sort(compareContributionsNewestFirst)
}

export function parseContributionCalendar(
  raw: unknown
): ContributionCalendar | null {
  const calendarNode = unwrapContributionCalendar(raw)
  if (calendarNode === null) {
    return null
  }

  const totalContributions = calendarNode.totalContributions
  if (
    typeof totalContributions !== "number" ||
    !Number.isInteger(totalContributions) ||
    totalContributions < 0
  ) {
    return null
  }

  const rawWeeks = calendarNode.weeks
  if (!Array.isArray(rawWeeks) || rawWeeks.length === 0) {
    return null
  }

  const weeks: ContributionWeek[] = []
  const byDate = new Map<
    string,
    { readonly utcMs: number; readonly count: number }
  >()

  for (const rawWeek of rawWeeks) {
    if (!isRecord(rawWeek) || !Array.isArray(rawWeek.contributionDays)) {
      continue
    }

    const days: ContributionDay[] = []
    for (const rawDay of rawWeek.contributionDays) {
      if (!isRecord(rawDay)) {
        continue
      }

      const utcMs = parseCalendarDateUtc(rawDay.date)
      if (utcMs === null || typeof rawDay.date !== "string") {
        continue
      }

      const count = rawDay.contributionCount
      if (typeof count !== "number" || !Number.isInteger(count) || count < 0) {
        continue
      }

      const levelKey = rawDay.contributionLevel
      if (
        typeof levelKey !== "string" ||
        !Object.hasOwn(CONTRIBUTION_LEVEL_MAP, levelKey)
      ) {
        continue
      }

      const level = CONTRIBUTION_LEVEL_MAP[levelKey]
      days.push({ date: rawDay.date, count, level })
      byDate.set(rawDay.date, { utcMs, count })
    }

    if (days.length > 0) {
      weeks.push({ days })
    }
  }

  if (byDate.size === 0) {
    return null
  }

  const sortedDays = Array.from(byDate.values()).sort(
    (left, right) => left.utcMs - right.utcMs
  )

  let activeDays = 0
  let currentStreak = 0
  let longestStreak = 0
  let previousActiveUtcMs: number | null = null

  for (const day of sortedDays) {
    if (day.count > 0) {
      activeDays += 1
      if (
        previousActiveUtcMs !== null &&
        day.utcMs - previousActiveUtcMs === DAY_MS
      ) {
        currentStreak += 1
      } else {
        currentStreak = 1
      }
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak
      }
      previousActiveUtcMs = day.utcMs
    } else {
      currentStreak = 0
      previousActiveUtcMs = null
    }
  }

  return {
    totalContributions,
    weeks,
    activeDays,
    longestStreak,
  }
}

export type MergeShowcaseInput = {
  readonly liveRepos: readonly PublicRepo[]
  readonly fallbackRepos: readonly PublicRepo[]
  readonly featuredSlugs: readonly RepoSlug[]
  readonly liveContributions: readonly OpenSourceContribution[]
  readonly fallbackContributions: readonly OpenSourceContribution[]
  readonly calendar: ContributionCalendar | null
  readonly failureReason: FallbackReason | null
  readonly fetchedAt: string
}

export function mergeWithFallback(
  input: MergeShowcaseInput
): GitHubShowcaseResult {
  const liveReposBySlug = new Map<string, PublicRepo>()
  for (const repo of input.liveRepos) {
    liveReposBySlug.set(repo.slug.toLowerCase(), repo)
  }

  const fallbackReposBySlug = new Map<string, PublicRepo>()
  for (const repo of input.fallbackRepos) {
    fallbackReposBySlug.set(repo.slug.toLowerCase(), repo)
  }

  const repos: PublicRepo[] = []
  if (input.featuredSlugs.length > 0) {
    const seenSlugs = new Set<string>()
    for (const slug of input.featuredSlugs) {
      const key = slug.toLowerCase()
      if (seenSlugs.has(key)) {
        continue
      }
      seenSlugs.add(key)

      const mergedRepo =
        liveReposBySlug.get(key) ?? fallbackReposBySlug.get(key)
      if (mergedRepo !== undefined) {
        repos.push(mergedRepo)
      }
    }
  } else {
    repos.push(
      ...(input.liveRepos.length > 0 ? input.liveRepos : input.fallbackRepos)
    )
  }

  const contributionsById = new Map<string, OpenSourceContribution>()
  for (const fallbackItem of input.fallbackContributions) {
    contributionsById.set(fallbackItem.id.toLowerCase(), fallbackItem)
  }
  for (const liveItem of input.liveContributions) {
    const key = liveItem.id.toLowerCase()
    const fallbackItem = contributionsById.get(key)
    const summary = liveItem.summary ?? fallbackItem?.summary
    contributionsById.set(
      key,
      summary !== undefined ? { ...liveItem, summary } : liveItem
    )
  }

  const contributions = Array.from(contributionsById.values()).sort(
    compareContributionsNewestFirst
  )

  const hasLiveData =
    input.liveRepos.length > 0 ||
    input.liveContributions.length > 0 ||
    input.calendar !== null

  if (hasLiveData) {
    return {
      kind: "live",
      repos,
      contributions,
      calendar: input.calendar,
      fetchedAt: input.fetchedAt,
    }
  }

  return {
    kind: "fallback",
    reason: input.failureReason ?? "empty",
    repos,
    contributions,
    calendar: null,
    fetchedAt: input.fetchedAt,
  }
}
