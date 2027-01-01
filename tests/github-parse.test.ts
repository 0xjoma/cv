import assert from "node:assert/strict"
import { describe, it } from "bun:test"

import { RESUME } from "../src/data/resume.ts"
import { createGitHubShowcaseClient } from "../src/lib/github/client.ts"
import type { FetchLike } from "../src/lib/github/client.ts"
import {
  buildAllowedReposMap,
  mergeWithFallback,
  parseContributionCalendar,
  parseGraphQLContributions,
  parseRepoSlug,
  parseRestPublicRepo,
  parseSearchMergedPrs,
} from "../src/lib/github/parse.ts"
import type {
  OpenSourceContribution,
  PublicRepo,
} from "../src/lib/github/types.ts"

describe("parseRepoSlug", () => {
  it("parses valid owner/repo slugs", () => {
    assert.deepEqual(parseRepoSlug("0xjoma/omarchy-mark-that"), {
      owner: "0xjoma",
      name: "omarchy-mark-that",
    })
    assert.deepEqual(parseRepoSlug("omacom/try-omarchy"), {
      owner: "omacom",
      name: "try-omarchy",
    })
    assert.deepEqual(parseRepoSlug("crytic/medusa.v2"), {
      owner: "crytic",
      name: "medusa.v2",
    })
  })

  it("rejects malformed slugs", () => {
    for (const invalid of [
      "",
      "0xjoma",
      "0xjoma/",
      "/cv",
      "0xjoma/cv/extra",
      "0xjoma/..",
      "0xjoma/.",
      " 0xjoma/cv",
      "0xjoma/cv ",
      "-bad/repo",
    ]) {
      assert.equal(parseRepoSlug(invalid), null, `expected null for ${invalid}`)
    }
  })
})

describe("parseRestPublicRepo", () => {
  const validPayload = {
    full_name: "0xjoma/omarchy-mark-that",
    name: "omarchy-mark-that",
    owner: { login: "0xjoma" },
    private: false,
    visibility: "public",
    description: "  QML desktop utility  ",
    html_url: "https://github.com/0xjoma/omarchy-mark-that",
    homepage: "https://github.com/0xjoma/omarchy-mark-that",
    language: "QML",
    stargazers_count: 14,
    pushed_at: "2026-11-20T12:00:00Z",
    topics: ["qml", "omarchy", 42, ""],
  }

  it("parses explicitly public repositories and attaches curated notes", () => {
    const repo = parseRestPublicRepo(
      validPayload,
      "QML tooling built for the Omarchy Linux desktop environment."
    )

    assert.deepEqual(repo, {
      slug: "0xjoma/omarchy-mark-that",
      name: "omarchy-mark-that",
      owner: "0xjoma",
      description: "QML desktop utility",
      url: "https://github.com/0xjoma/omarchy-mark-that",
      homepageUrl: "https://github.com/0xjoma/omarchy-mark-that",
      language: "QML",
      stars: 14,
      pushedAt: "2026-11-20T12:00:00Z",
      topics: ["qml", "omarchy"],
      note: "QML tooling built for the Omarchy Linux desktop environment.",
    })
  })

  it("rejects private repos and repos missing the private boolean", () => {
    assert.equal(parseRestPublicRepo({ ...validPayload, private: true }), null)

    const { private: _omitted, ...missingPrivate } = validPayload
    assert.equal(parseRestPublicRepo(missingPrivate), null)

    assert.equal(
      parseRestPublicRepo({ ...validPayload, private: "false" }),
      null
    )
    assert.equal(
      parseRestPublicRepo({ ...validPayload, visibility: "internal" }),
      null
    )
  })

  it("rejects malformed payloads and unsafe URLs", () => {
    assert.equal(parseRestPublicRepo(null), null)
    assert.equal(parseRestPublicRepo("not-an-object"), null)
    assert.equal(parseRestPublicRepo([]), null)
    assert.equal(
      parseRestPublicRepo({
        ...validPayload,
        html_url: "javascript:alert(1)",
      }),
      null
    )

    const repoWithUnsafeHomepage = parseRestPublicRepo({
      ...validPayload,
      homepage: "javascript:alert(1)",
    })
    assert.equal(repoWithUnsafeHomepage?.homepageUrl, null)
  })
})

describe("parseSearchMergedPrs", () => {
  const allowedRepos = buildAllowedReposMap(RESUME.contributedRepos)

  it("keeps allowlisted merged PRs, attaches curated summaries, and sorts newest first", () => {
    const payload = {
      total_count: 4,
      items: [
        {
          number: 831,
          title: "Fix startup panic when seeding malformed Slither constants",
          html_url: "https://github.com/crytic/medusa/pull/831",
          repository_url: "https://api.github.com/repos/crytic/medusa",
          pull_request: {
            merged_at: "2026-05-14T17:52:54Z",
          },
        },
        {
          number: 1,
          title: "Communicate using Markdown exercise",
          html_url:
            "https://github.com/Exp-Communicate-Using-Markdown-Cohort-1/series-communicate-using-markdown-0xjoma/pull/1",
          repository_url:
            "https://api.github.com/repos/Exp-Communicate-Using-Markdown-Cohort-1/series-communicate-using-markdown-0xjoma",
          pull_request: {
            merged_at: "2026-11-25T10:00:00Z",
          },
        },
        {
          number: 456,
          title: "Move slow TCP socket closes off QEMU's main loop",
          html_url: "https://github.com/omacom/try-omarchy/pull/456",
          repository_url: "https://api.github.com/repos/omacom/try-omarchy",
          pull_request: {
            merged_at: "2026-11-19T14:07:19Z",
          },
        },
        {
          number: 457,
          title: "Unmerged draft PR",
          html_url: "https://github.com/omacom/try-omarchy/pull/457",
          repository_url: "https://api.github.com/repos/omacom/try-omarchy",
          pull_request: {
            merged_at: null,
          },
        },
      ],
    }

    const result = parseSearchMergedPrs(payload, allowedRepos)

    assert.deepEqual(result, [
      {
        id: "omacom/try-omarchy#456",
        repo: "omacom/try-omarchy",
        number: 456,
        title: "Move slow TCP socket closes off QEMU's main loop",
        url: "https://github.com/omacom/try-omarchy/pull/456",
        mergedAt: "2026-11-19T14:07:19Z",
        summary:
          "Moved slow TCP socket closes off QEMU's main loop to keep the Linux guest responsive.",
      },
      {
        id: "crytic/medusa#831",
        repo: "crytic/medusa",
        number: 831,
        title: "Fix startup panic when seeding malformed Slither constants",
        url: "https://github.com/crytic/medusa/pull/831",
        mergedAt: "2026-05-14T17:52:54Z",
        summary:
          "Fixed a Go startup panic when seeding values from malformed Slither constants.",
      },
    ])
  })

  it("handles malformed search payloads gracefully", () => {
    assert.deepEqual(parseSearchMergedPrs(null, allowedRepos), [])
    assert.deepEqual(parseSearchMergedPrs({}, allowedRepos), [])
    assert.deepEqual(
      parseSearchMergedPrs(
        { items: [null, 123, { number: -1 }] },
        allowedRepos
      ),
      []
    )
  })
})

describe("parseGraphQLContributions", () => {
  const allowedRepos = buildAllowedReposMap(RESUME.contributedRepos)

  it("rejects private PRs, missing isPrivate, and non-allowlisted repos", () => {
    const payload = {
      data: {
        search: {
          nodes: [
            {
              number: 99,
              title: "Secret internal PR",
              url: "https://github.com/omacom/try-omarchy/pull/99",
              mergedAt: "2026-11-26T00:00:00Z",
              repository: {
                nameWithOwner: "omacom/try-omarchy",
                isPrivate: true,
              },
            },
            {
              number: 100,
              title: "Unknown visibility PR",
              url: "https://github.com/omacom/try-omarchy/pull/100",
              mergedAt: "2026-11-26T00:00:00Z",
              repository: {
                nameWithOwner: "omacom/try-omarchy",
              },
            },
            {
              number: 1,
              title: "Unlisted cohort repo PR",
              url: "https://github.com/Exp-Communicate-Using-Markdown-Cohort-1/series-communicate-using-markdown-0xjoma/pull/1",
              mergedAt: "2026-11-27T00:00:00Z",
              repository: {
                nameWithOwner:
                  "Exp-Communicate-Using-Markdown-Cohort-1/series-communicate-using-markdown-0xjoma",
                isPrivate: false,
              },
            },
            {
              number: 831,
              title:
                "Fix startup panic when seeding malformed Slither constants",
              url: "https://github.com/crytic/medusa/pull/831",
              mergedAt: "2026-05-14T17:52:54Z",
              repository: {
                nameWithOwner: "crytic/medusa",
                isPrivate: false,
              },
            },
            {
              number: 456,
              title: "Move slow TCP socket closes off QEMU's main loop",
              url: "https://github.com/omacom/try-omarchy/pull/456",
              mergedAt: "2026-11-19T14:07:19Z",
              repository: {
                nameWithOwner: "omacom/try-omarchy",
                isPrivate: false,
              },
            },
          ],
        },
      },
    }

    const result = parseGraphQLContributions(payload, allowedRepos)

    assert.equal(result.length, 2)
    assert.equal(result[0]?.id, "omacom/try-omarchy#456")
    assert.equal(result[1]?.id, "crytic/medusa#831")
    assert.equal(
      result[0]?.summary,
      "Moved slow TCP socket closes off QEMU's main loop to keep the Linux guest responsive."
    )
  })

  it("handles malformed GraphQL responses safely", () => {
    assert.deepEqual(parseGraphQLContributions(undefined, allowedRepos), [])
    assert.deepEqual(
      parseGraphQLContributions(
        { data: { search: { nodes: null } } },
        allowedRepos
      ),
      []
    )
  })
})

describe("parseContributionCalendar", () => {
  it("maps GitHub contribution levels and computes active days and streaks across week boundaries", () => {
    const payload = {
      data: {
        user: {
          contributionsCollection: {
            contributionCalendar: {
              totalContributions: 19,
              weeks: [
                {
                  contributionDays: [
                    {
                      date: "2025-12-30",
                      contributionCount: 1,
                      contributionLevel: "FIRST_QUARTILE",
                    },
                    {
                      date: "2025-12-31",
                      contributionCount: 3,
                      contributionLevel: "SECOND_QUARTILE",
                    },
                  ],
                },
                {
                  contributionDays: [
                    {
                      date: "2026-01-01",
                      contributionCount: 6,
                      contributionLevel: "THIRD_QUARTILE",
                    },
                    {
                      date: "2026-01-02",
                      contributionCount: 0,
                      contributionLevel: "NONE",
                    },
                    {
                      date: "2026-01-03",
                      contributionCount: 9,
                      contributionLevel: "FOURTH_QUARTILE",
                    },
                  ],
                },
              ],
            },
          },
        },
      },
    }

    const calendar = parseContributionCalendar(payload)

    assert.deepEqual(calendar, {
      totalContributions: 19,
      activeDays: 4,
      longestStreak: 3,
      weeks: [
        {
          days: [
            { date: "2025-12-30", count: 1, level: 1 },
            { date: "2025-12-31", count: 3, level: 2 },
          ],
        },
        {
          days: [
            { date: "2026-01-01", count: 6, level: 3 },
            { date: "2026-01-02", count: 0, level: 0 },
            { date: "2026-01-03", count: 9, level: 4 },
          ],
        },
      ],
    })
  })

  it("resets streak across missing calendar dates and ignores malformed days", () => {
    const calendar = parseContributionCalendar({
      totalContributions: 4,
      weeks: [
        {
          contributionDays: [
            {
              date: "2026-02-01",
              contributionCount: 2,
              contributionLevel: "FIRST_QUARTILE",
            },
            {
              date: "2026-02-03",
              contributionCount: 2,
              contributionLevel: "SECOND_QUARTILE",
            },
            {
              date: "2026-02-31",
              contributionCount: 5,
              contributionLevel: "FOURTH_QUARTILE",
            },
            {
              date: "2026-02-04",
              contributionCount: 1,
              contributionLevel: "UNKNOWN_LEVEL",
            },
          ],
        },
      ],
    })

    assert.ok(calendar)
    assert.equal(calendar.activeDays, 2)
    assert.equal(calendar.longestStreak, 1)
    assert.equal(calendar.weeks[0]?.days.length, 2)
  })

  it("returns null for malformed or empty calendars", () => {
    assert.equal(parseContributionCalendar(null), null)
    assert.equal(parseContributionCalendar({}), null)
    assert.equal(
      parseContributionCalendar({ totalContributions: 0, weeks: [] }),
      null
    )
    assert.equal(
      parseContributionCalendar({
        totalContributions: -5,
        weeks: [
          {
            contributionDays: [
              {
                date: "2026-01-01",
                contributionCount: 1,
                contributionLevel: "FIRST_QUARTILE",
              },
            ],
          },
        ],
      }),
      null
    )
  })
})

describe("mergeWithFallback", () => {
  const fetchedAt = "2026-11-29T00:00:00.000Z"

  it("fills missing individual repos and contributions from fallback while keeping kind live", () => {
    const fallbackSecondRepo: PublicRepo = {
      slug: "0xjoma/cv",
      name: "cv",
      owner: "0xjoma",
      description: "Fallback CV description",
      url: "https://github.com/0xjoma/cv",
      homepageUrl: null,
      language: "TypeScript",
      stars: 0,
      pushedAt: null,
      topics: ["tanstack-start"],
      note: "Minimalist TanStack Start and shadcn/ui CV fed by public GitHub data.",
    }

    const liveRepo: PublicRepo = {
      slug: "SaabFi/small-loans-v2",
      name: "small-loans-v2",
      owner: "SaabFi",
      description: "Live description from GitHub",
      url: "https://github.com/SaabFi/small-loans-v2",
      homepageUrl: "https://docs.saabfi.com/smart-contracts",
      language: "Solidity",
      stars: 7,
      pushedAt: "2026-12-19T19:10:33Z",
      topics: ["solidity"],
      note: RESUME.featuredRepos[0].note,
    }

    const livePr: OpenSourceContribution = {
      id: "omacom/try-omarchy#456",
      repo: "omacom/try-omarchy",
      number: 456,
      title: "Live PR title",
      url: "https://github.com/omacom/try-omarchy/pull/456",
      mergedAt: "2026-11-19T14:07:19Z",
    }

    const result = mergeWithFallback({
      liveRepos: [liveRepo],
      fallbackRepos: [...RESUME.fallbackRepos, fallbackSecondRepo],
      featuredSlugs: [
        ...RESUME.featuredRepos.map((repo) => repo.slug),
        "0xjoma/cv",
      ],
      liveContributions: [livePr],
      fallbackContributions: RESUME.fallbackContributions,
      calendar: null,
      failureReason: "network",
      fetchedAt,
    })

    assert.equal(result.kind, "live")
    assert.equal(result.repos.length, 3)
    assert.equal(result.repos[0]?.slug, "SaabFi/small-loans-v2")
    assert.equal(result.repos[0]?.stars, 7)
    assert.equal(result.repos[1]?.slug, "SaabFi/token")
    assert.equal(result.repos[2]?.slug, "0xjoma/cv")

    assert.equal(
      result.contributions.length,
      RESUME.fallbackContributions.length
    )
    const liveOmarchy = result.contributions.find(
      (item) => item.id === "omacom/try-omarchy#456"
    )
    assert.ok(liveOmarchy)
    assert.equal(liveOmarchy.title, "Live PR title")
    assert.equal(
      liveOmarchy.summary,
      "Moved slow TCP socket closes off QEMU's main loop to keep the Linux guest responsive."
    )
    assert.ok(
      result.contributions.some((item) => item.id === "Valen-Team/Roller#200")
    )
    assert.ok(
      result.contributions.some((item) => item.id === "crytic/medusa#831")
    )
  })

  it("returns fallback result when no live data is available", () => {
    const result = mergeWithFallback({
      liveRepos: [],
      fallbackRepos: RESUME.fallbackRepos,
      featuredSlugs: RESUME.featuredRepos.map((repo) => repo.slug),
      liveContributions: [],
      fallbackContributions: RESUME.fallbackContributions,
      calendar: null,
      failureReason: "rate_limited",
      fetchedAt,
    })

    assert.equal(result.kind, "fallback")
    assert.equal(result.reason, "rate_limited")
    assert.equal(result.calendar, null)
    assert.equal(result.repos.length, RESUME.fallbackRepos.length)
    assert.equal(
      result.contributions.length,
      RESUME.fallbackContributions.length
    )
  })
})

describe("createGitHubShowcaseClient", () => {
  it("deduplicates in-flight requests and caches responses for the TTL window", async () => {
    let currentTime = 1_700_000_000_000
    let fetchCalls = 0

    const mockFetch: FetchLike = async (input) => {
      fetchCalls += 1
      const url = typeof input === "string" ? input : input.toString()

      if (url.includes("/repos/SaabFi/small-loans-v2")) {
        return new Response(
          JSON.stringify({
            full_name: "SaabFi/small-loans-v2",
            name: "small-loans-v2",
            owner: { login: "SaabFi" },
            private: false,
            description: "Solidity smart contracts for SaabFi Small Loans V2",
            html_url: "https://github.com/SaabFi/small-loans-v2",
            homepage: "https://docs.saabfi.com/smart-contracts",
            stargazers_count: 5,
            language: "Solidity",
          }),
          { status: 200 }
        )
      }

      if (url.includes("/repos/SaabFi/token")) {
        return new Response(
          JSON.stringify({
            full_name: "SaabFi/token",
            name: "token",
            owner: { login: "SaabFi" },
            private: false,
            description:
              "Official SAABFI ERC-20 token on Base. Fixed supply, non-upgradeable.",
            html_url: "https://github.com/SaabFi/token",
            homepage: "https://saabfi.com/",
            stargazers_count: 2,
            language: "Solidity",
          }),
          { status: 200 }
        )
      }

      return new Response(JSON.stringify({ items: [] }), { status: 200 })
    }

    const client = createGitHubShowcaseClient({
      fetchImpl: mockFetch,
      getToken: () => null,
      now: () => currentTime,
      cacheTtlMs: 15 * 60 * 1000,
    })

    const [first, second] = await Promise.all([
      client.getShowcase(),
      client.getShowcase(),
    ])
    assert.equal(first.kind, "live")
    assert.equal(first.calendar, null)
    assert.deepEqual(
      first.repos.map((repo) => ({ slug: repo.slug, stars: repo.stars })),
      [
        { slug: "SaabFi/small-loans-v2", stars: 5 },
        { slug: "SaabFi/token", stars: 2 },
      ]
    )
    assert.deepEqual(first, second)
    const callsAfterFirstWave = fetchCalls
    assert.equal(
      callsAfterFirstWave,
      RESUME.featuredRepos.length + RESUME.contributedRepos.length
    )

    currentTime += 5 * 60 * 1000
    await client.getShowcase()
    assert.equal(fetchCalls, callsAfterFirstWave)

    currentTime += 11 * 60 * 1000
    await client.getShowcase()
    assert.equal(fetchCalls, callsAfterFirstWave * 2)
  })

  it("uses GraphQL when CV_GITHUB_PAT is present and falls back cleanly on rate limit", async () => {
    const rateLimitedClient = createGitHubShowcaseClient({
      fetchImpl: async () =>
        new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
          status: 403,
          headers: { "x-ratelimit-remaining": "0" },
        }),
      getToken: () => "test-token",
    })

    const fallback = await rateLimitedClient.getShowcase()
    assert.equal(fallback.kind, "fallback")
    assert.equal(fallback.reason, "rate_limited")
    assert.equal(fallback.repos.length, RESUME.fallbackRepos.length)
    assert.equal(
      fallback.contributions.length,
      RESUME.fallbackContributions.length
    )

    const tokenClient = createGitHubShowcaseClient({
      fetchImpl: async (input) => {
        const url = typeof input === "string" ? input : input.toString()
        if (url.endsWith("/graphql")) {
          return new Response(
            JSON.stringify({
              data: {
                user: {
                  contributionsCollection: {
                    contributionCalendar: {
                      totalContributions: 12,
                      weeks: [
                        {
                          contributionDays: [
                            {
                              date: "2026-11-28",
                              contributionCount: 4,
                              contributionLevel: "THIRD_QUARTILE",
                            },
                          ],
                        },
                      ],
                    },
                  },
                },
                search: {
                  nodes: [
                    {
                      number: 456,
                      title: "Move slow TCP socket closes off QEMU's main loop",
                      url: "https://github.com/omacom/try-omarchy/pull/456",
                      mergedAt: "2026-11-19T14:07:19Z",
                      repository: {
                        nameWithOwner: "omacom/try-omarchy",
                        isPrivate: false,
                      },
                    },
                  ],
                },
              },
            }),
            { status: 200 }
          )
        }
        return new Response(null, { status: 500 })
      },
      getToken: () => "test-token",
    })

    const live = await tokenClient.getShowcase()
    assert.equal(live.kind, "live")
    assert.ok(live.calendar)
    assert.equal(live.calendar.totalContributions, 12)
    assert.equal(live.calendar.longestStreak, 1)
    assert.equal(live.contributions.length, RESUME.fallbackContributions.length)
  })

  it("never throws when fetch rejects and returns network fallback", async () => {
    const offlineClient = createGitHubShowcaseClient({
      fetchImpl: async () => {
        throw new TypeError("network unreachable")
      },
      getToken: () => null,
    })

    const result = await offlineClient.getShowcase()
    assert.equal(result.kind, "fallback")
    assert.equal(result.reason, "network")
    assert.equal(result.calendar, null)
    assert.equal(result.repos.length, RESUME.fallbackRepos.length)
    assert.equal(
      result.contributions.length,
      RESUME.fallbackContributions.length
    )
  })
})
