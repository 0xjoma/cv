import {
  Link,
  createFileRoute,
  stripSearchParams,
} from "@tanstack/react-router"
import { ArrowLeft, ArrowUpRight, BookOpen, RotateCcw } from "lucide-react"

import { XMark } from "@/components/cv-sections"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FEED_ITEMS, collectFeedTags, filterFeedItems } from "@/data/feed"
import type { FeedItem, FeedKindFilter } from "@/data/feed"
import { RESUME } from "@/data/resume"
import { formatShortDate } from "@/lib/date"

export type FeedSearch = {
  readonly kind: FeedKindFilter
  readonly tag?: string
}

function parseFeedKind(value: unknown): FeedKindFilter {
  if (value === "x" || value === "article" || value === "all") {
    return value
  }
  return "all"
}

function parseFeedTag(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined
  }
  const normalized = value.trim().toLowerCase()
  return normalized.length > 0 ? normalized : undefined
}

export function parseFeedSearch(search: Record<string, unknown>): FeedSearch {
  return {
    kind: parseFeedKind(search.kind),
    tag: parseFeedTag(search.tag),
  }
}

function buildFeedSearch(
  kind: FeedKindFilter,
  tag: string | undefined
): FeedSearch {
  return { kind, tag }
}

const KIND_OPTIONS: readonly {
  readonly value: FeedKindFilter
  readonly label: string
}[] = [
  { value: "all", label: "All" },
  { value: "x", label: "X" },
  { value: "article", label: "Articles" },
]

const ALL_TAGS = collectFeedTags(FEED_ITEMS)

export const Route = createFileRoute("/feed")({
  validateSearch: parseFeedSearch,
  search: {
    middlewares: [stripSearchParams({ kind: "all", tag: undefined })],
  },
  head: () => ({
    meta: [
      {
        title: `Reading & X Feed · ${RESUME.name}`,
      },
      {
        name: "description",
        content: `Curated X posts, technical articles, and engineering notes from ${RESUME.name}.`,
      },
      {
        property: "og:title",
        content: `Reading & X Feed · ${RESUME.name}`,
      },
      {
        property: "og:description",
        content: `Curated X posts, technical articles, and engineering notes from ${RESUME.name}.`,
      },
    ],
  }),
  component: FeedPage,
})

function FeedSourceBadge({ item }: { readonly item: FeedItem }) {
  switch (item.kind) {
    case "x":
      return (
        <Badge
          variant="secondary"
          className="h-6 rounded-full border border-border/60 px-2.5 font-mono text-[11px] font-medium"
        >
          <XMark className="size-3" />
          <span>{item.handle}</span>
        </Badge>
      )
    case "article":
      return (
        <Badge
          variant="secondary"
          className="h-6 rounded-full border border-border/60 px-2.5 font-mono text-[11px] font-medium"
        >
          <BookOpen className="size-3" aria-hidden="true" />
          <span>{item.publication}</span>
        </Badge>
      )
    default: {
      const _exhaustive: never = item
      return _exhaustive
    }
  }
}

function FeedPage() {
  const { kind, tag } = Route.useSearch()
  const filteredItems = filterFeedItems(FEED_ITEMS, { kind, tag })
  const hasActiveFilter = kind !== "all" || tag !== undefined

  return (
    <main className="mx-auto max-w-[740px] px-5 pt-12 pb-28 sm:px-8 sm:pt-16">
      <div className="space-y-8">
        <header className="space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to CV</span>
          </Link>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
              Reading &amp; X Feed
            </h1>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {filteredItems.length} of {FEED_ITEMS.length}
            </span>
          </div>

          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            Curated X threads, engineering write-ups, and books on systems,
            security architecture, and onchain software.
          </p>
        </header>

        <section
          aria-label="Feed filters"
          className="glass-panel space-y-3.5 rounded-2xl p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 rounded-full bg-foreground/[0.04] p-1 dark:bg-white/[0.04]">
              {KIND_OPTIONS.map((option) => {
                const active = kind === option.value
                const count = filterFeedItems(FEED_ITEMS, {
                  kind: option.value,
                  tag,
                }).length

                return (
                  <Link
                    key={option.value}
                    to="/feed"
                    search={buildFeedSearch(option.value, tag)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                      active
                        ? "glass-pill text-foreground"
                        : "border border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{option.label}</span>
                    <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                      {count}
                    </span>
                  </Link>
                )
              })}
            </div>

            {hasActiveFilter ? (
              <Link
                to="/feed"
                search={{ kind: "all" }}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span>Clear</span>
              </Link>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ALL_TAGS.map((itemTag) => {
              const active = tag === itemTag
              const nextTag = active ? undefined : itemTag

              return (
                <Link
                  key={itemTag}
                  to="/feed"
                  search={buildFeedSearch(kind, nextTag)}
                  className={`inline-flex h-6 items-center rounded-full px-2.5 font-mono text-[11px] transition-colors ${
                    active
                      ? "bg-foreground text-background"
                      : "border border-border/70 bg-background/45 text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  #{itemTag}
                </Link>
              )
            })}
          </div>
        </section>

        {filteredItems.length === 0 ? (
          <div className="glass-panel space-y-3 rounded-2xl p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No items match the current filter.
            </p>
            <p className="text-xs text-muted-foreground">
              Clear the active tag or switch back to all sources.
            </p>
            <div className="pt-1">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="rounded-full"
              >
                <Link to="/feed" search={{ kind: "all" }}>
                  Reset filters
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <section aria-label="Feed entries" className="space-y-3.5">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="glass-card rounded-2xl p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FeedSourceBadge item={item} />
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {formatShortDate(item.date)}
                  </span>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-3 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h2 className="text-[15px] font-semibold tracking-tight text-foreground group-hover:underline">
                      {item.title}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {item.author}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="mt-1 size-4 shrink-0 text-muted-foreground opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>

                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {item.note}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {item.tags.map((itemTag) => {
                    const normalized = itemTag.toLowerCase()
                    const active = tag === normalized
                    return (
                      <Link
                        key={itemTag}
                        to="/feed"
                        search={buildFeedSearch(
                          kind,
                          active ? undefined : normalized
                        )}
                        className={`inline-flex h-5 items-center rounded-full px-2 font-mono text-[10.5px] transition-colors ${
                          active
                            ? "bg-foreground text-background"
                            : "border border-border/60 bg-background/40 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        #{normalized}
                      </Link>
                    )
                  })}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  )
}
