export type XFeedItem = {
  readonly kind: "x"
  readonly id: string
  readonly title: string
  readonly author: string
  readonly handle: string
  readonly url: string
  readonly date: string
  readonly note: string
  readonly tags: readonly string[]
}

export type ArticleFeedItem = {
  readonly kind: "article"
  readonly id: string
  readonly title: string
  readonly author: string
  readonly publication: string
  readonly url: string
  readonly date: string
  readonly note: string
  readonly tags: readonly string[]
}

export type FeedItem = XFeedItem | ArticleFeedItem

export type FeedKind = FeedItem["kind"]

export type FeedKindFilter = "all" | FeedKind

export type FeedFilter = {
  readonly kind?: FeedKindFilter
  readonly tag?: string | null
}

export const FEED_ITEMS = [
  {
    kind: "x",
    id: "x-0xjoma-stream",
    title: "Notes on systems, security architecture, and onchain lending",
    author: "Jomael Ortiz Perez",
    handle: "@0xjoma",
    url: "https://x.com/0xjoma",
    date: "2026-11-28",
    note: "Ongoing field notes on Linux tooling, security architecture, and building predictable onchain lending software at SaabFi.",
    tags: ["systems", "security", "onchain"],
  },
  {
    kind: "article",
    id: "article-try-omarchy-456",
    title: "Move slow TCP socket closes off QEMU's main loop",
    author: "Jomael Ortiz Perez",
    publication: "omacom/try-omarchy #456",
    url: "https://github.com/omacom/try-omarchy/pull/456",
    date: "2026-11-19",
    note: "Moved slow TCP socket teardown off QEMU's main event loop so the Linux guest stays responsive under stalled connections.",
    tags: ["systems", "linux", "open-source"],
  },
  {
    kind: "article",
    id: "article-medusa-831",
    title: "Fix Go startup panic when seeding malformed Slither constants",
    author: "Jomael Ortiz Perez",
    publication: "crytic/medusa #831",
    url: "https://github.com/crytic/medusa/pull/831",
    date: "2026-05-14",
    note: "Guarded constant seeding in Trail of Bits' Medusa smart-contract fuzzer so malformed Slither outputs do not crash startup.",
    tags: ["security", "go", "open-source"],
  },
  {
    kind: "article",
    id: "article-ddia",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    publication: "O'Reilly Media",
    url: "https://dataintensive.net/",
    date: "2017-03-16",
    note: "Reference guide for reasoning about storage engines, replication, consistency guarantees, and fault-tolerant systems.",
    tags: ["systems", "architecture"],
  },
] as const satisfies readonly FeedItem[]

export function filterFeedItems(
  items: readonly FeedItem[],
  filter: FeedFilter = {}
): FeedItem[] {
  const kind = filter.kind ?? "all"
  const normalizedTag = filter.tag?.trim().toLowerCase() ?? ""

  return items.filter((item) => {
    if (kind !== "all" && item.kind !== kind) {
      return false
    }

    if (normalizedTag.length > 0) {
      return item.tags.some((tag) => tag.toLowerCase() === normalizedTag)
    }

    return true
  })
}

export function collectFeedTags(items: readonly FeedItem[]): string[] {
  const seen = new Set<string>()
  for (const item of items) {
    for (const tag of item.tags) {
      seen.add(tag.toLowerCase())
    }
  }
  return Array.from(seen).sort()
}
