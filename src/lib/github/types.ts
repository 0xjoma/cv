export type RepoSlug = `${string}/${string}`

export type ParsedRepoSlug = {
  readonly owner: string
  readonly name: string
}

export type ContributionLevel = 0 | 1 | 2 | 3 | 4

export type ContributionDay = {
  readonly date: string
  readonly count: number
  readonly level: ContributionLevel
}

export type ContributionWeek = {
  readonly days: readonly ContributionDay[]
}

export type ContributionCalendar = {
  readonly totalContributions: number
  readonly weeks: readonly ContributionWeek[]
  readonly activeDays: number
  readonly longestStreak: number
}

export type PublicRepo = {
  readonly slug: RepoSlug
  readonly name: string
  readonly owner: string
  readonly description: string
  readonly url: string
  readonly homepageUrl: string | null
  readonly language: string | null
  readonly stars: number
  readonly pushedAt: string | null
  readonly topics: readonly string[]
  readonly note?: string
}

export type OpenSourceContribution = {
  readonly id: string
  readonly repo: RepoSlug
  readonly number: number
  readonly title: string
  readonly url: string
  readonly mergedAt: string
  readonly summary?: string
}

export type FeaturedRepoConfig = {
  readonly slug: RepoSlug
  readonly note?: string
}

export type ContributedRepoConfig = {
  readonly slug: RepoSlug
  readonly summaries?: Readonly<Record<number, string>>
}

export type FallbackReason = "network" | "rate_limited" | "empty"

export type GitHubShowcaseResult =
  | {
      readonly kind: "live"
      readonly repos: readonly PublicRepo[]
      readonly contributions: readonly OpenSourceContribution[]
      readonly calendar: ContributionCalendar | null
      readonly fetchedAt: string
    }
  | {
      readonly kind: "fallback"
      readonly reason: FallbackReason
      readonly repos: readonly PublicRepo[]
      readonly contributions: readonly OpenSourceContribution[]
      readonly calendar: null
      readonly fetchedAt: string
    }
