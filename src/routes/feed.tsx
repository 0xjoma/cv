import {
  Link,
  createFileRoute,
  stripSearchParams,
} from "@tanstack/react-router"
import { ArrowUpRight, BookOpen } from "lucide-react"

import { XMark } from "@/components/cv-sections"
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
  { value: "all", label: `All (${FEED_ITEMS.length})` },
  { value: "x", label: "X Posts" },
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
        content: `Curated X posts, open-source pull requests, and technical articles worth revisiting from ${RESUME.name}.`,
      },
      {
        property: "og:title",
        content: `Reading & X Feed · ${RESUME.name}`,
      },
      {
        property: "og:description",
        content: `Curated X posts, open-source pull requests, and technical articles worth revisiting from ${RESUME.name}.`,
      },
    ],
  }),
  component: FeedPage,
})

function FeedSourceMeta({ item }: { readonly item: FeedItem }) {
  switch (item.kind) {
    case "x":
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-subtle-foreground">
          <XMark className="size-3.5 text-subtle-foreground" />
          <span>{item.handle}</span>
        </span>
      )
    case "article":
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-subtle-foreground">
          <BookOpen
            className="size-3.5 text-subtle-foreground"
            aria-hidden="true"
          />
          <span>{item.publication}</span>
        </span>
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
    <main className="mx-auto max-w-[720px] px-5 pt-8 pb-12 sm:px-0 sm:pt-14 sm:pb-18">
      <div className="space-y-8">
        <header className="space-y-2">
          <h1 className="text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-foreground sm:text-[30px]">
            Reading &amp; X Feed
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Curated X posts, open-source pull requests, and technical articles
            worth revisiting.
          </p>
        </header>

        <section
          aria-label="Feed filters"
          className="space-y-3 border-b border-border pb-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {KIND_OPTIONS.map((option) => {
                const active = kind === option.value

                return (
                  <Link
                    key={option.value}
                    to="/feed"
                    search={buildFeedSearch(option.value, tag)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? "border border-primary bg-primary text-primary-foreground"
                        : "border border-border bg-background text-foreground shadow-[0_1px_2px_rgba(19,19,22,0.06)] hover:bg-secondary dark:bg-card dark:hover:bg-secondary"
                    }`}
                  >
                    {option.label}
                  </Link>
                )
              })}
            </div>

            {hasActiveFilter ? (
              <Link
                to="/feed"
                search={{ kind: "all" }}
                className="text-xs font-medium text-subtle-foreground transition-colors hover:text-foreground"
              >
                Clear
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
                  className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-sm font-medium transition-colors ${
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:text-foreground dark:bg-card"
                  }`}
                >
                  #{itemTag}
                </Link>
              )
            })}
          </div>
        </section>

        {filteredItems.length === 0 ? (
          <div className="landify-card space-y-3 rounded-xl p-8 text-center">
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
                className="rounded-lg"
              >
                <Link to="/feed" search={{ kind: "all" }}>
                  Reset filters
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <section aria-label="Feed entries">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="border-b border-border py-5 first:pt-0 last:border-b-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FeedSourceMeta item={item} />
                  <span className="font-mono text-xs text-subtle-foreground tabular-nums">
                    {formatShortDate(item.date)}
                  </span>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-2 flex items-start justify-between gap-3"
                >
                  <h2 className="text-base font-semibold tracking-[-0.015em] text-foreground group-hover:underline">
                    {item.title}
                  </h2>
                  <ArrowUpRight
                    className="mt-1 size-4 shrink-0 text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.note}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-subtle-foreground">
                    {item.author}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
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
                          className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-medium transition-colors ${
                            active
                              ? "bg-foreground text-background"
                              : "bg-secondary text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {normalized}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5 font-mono text-xs text-subtle-foreground">
          <span>@{RESUME.handle}</span>
          <span>jomaelortizperez.com/feed</span>
        </footer>
      </div>
    </main>
  )
}
