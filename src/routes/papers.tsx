import {
  Link,
  createFileRoute,
  stripSearchParams,
} from "@tanstack/react-router"
import { ArrowUpRight, Download, FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PAPERS, collectPaperTags, filterPapers } from "@/data/papers"
import { RESUME } from "@/data/resume"
import { formatShortDate } from "@/lib/date"

export type PapersSearch = {
  readonly tag?: string
}

function parsePaperTag(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined
  }
  const normalized = value.trim().toLowerCase()
  return normalized.length > 0 ? normalized : undefined
}

function parsePapersSearch(search: Record<string, unknown>): PapersSearch {
  return {
    tag: parsePaperTag(search.tag),
  }
}

const ALL_TAGS = collectPaperTags(PAPERS)

export const Route = createFileRoute("/papers")({
  validateSearch: parsePapersSearch,
  search: {
    middlewares: [stripSearchParams({ tag: undefined })],
  },
  head: () => ({
    meta: [
      {
        title: `Papers · ${RESUME.name}`,
      },
      {
        name: "description",
        content: `Academic papers and technical writeups by ${RESUME.name}.`,
      },
      {
        property: "og:title",
        content: `Papers · ${RESUME.name}`,
      },
      {
        property: "og:description",
        content: `Academic papers and technical writeups by ${RESUME.name}.`,
      },
    ],
  }),
  component: PapersPage,
})

function PapersPage() {
  const { tag } = Route.useSearch()
  const filteredPapers = filterPapers(PAPERS, { tag })
  const hasActiveFilter = tag !== undefined

  return (
    <main className="mx-auto max-w-[720px] px-5 pt-8 pb-12 sm:px-0 sm:pt-14 sm:pb-18 print:max-w-none print:px-0 print:py-0">
      <div className="space-y-8 print:space-y-4">
        <header className="space-y-2 print:space-y-1">
          <h1 className="text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-foreground sm:text-[30px] print:text-xl">
            Papers
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base print:text-[11px] print:leading-snug print:text-neutral-700">
            Academic papers and technical writeups on security architecture and
            systems.
          </p>
        </header>

        {ALL_TAGS.length > 0 ? (
          <section
            aria-label="Paper topic filters"
            data-print-hidden="true"
            className="space-y-3 border-b border-border pb-5 print:hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {ALL_TAGS.map((itemTag) => {
                  const active = tag === itemTag
                  const nextTag = active ? undefined : itemTag

                  return (
                    <Link
                      key={itemTag}
                      to="/papers"
                      search={{ tag: nextTag }}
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

              {hasActiveFilter ? (
                <Link
                  to="/papers"
                  search={{}}
                  className="text-xs font-medium text-subtle-foreground transition-colors hover:text-foreground"
                >
                  Clear
                </Link>
              ) : null}
            </div>
          </section>
        ) : null}

        {PAPERS.length === 0 ? (
          <div className="landify-card space-y-3 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No papers uploaded yet.
            </p>
            <p className="text-xs text-muted-foreground">
              Academic papers and technical writeups will appear here as PDFs
              are added.
            </p>
            <div className="pt-1">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="rounded-lg"
              >
                <Link to="/">Return to CV</Link>
              </Button>
            </div>
          </div>
        ) : filteredPapers.length === 0 ? (
          <div className="landify-card space-y-3 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No papers match the selected topic.
            </p>
            <p className="text-xs text-muted-foreground">
              Clear the active tag to view all uploaded papers.
            </p>
            <div className="pt-1">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="rounded-lg"
              >
                <Link to="/papers" search={{}}>
                  Reset filter
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <section aria-label="Uploaded papers">
            {filteredPapers.map((paper) => (
              <article
                key={paper.id}
                className="border-b border-border py-5 first:pt-0 last:border-b-0 print:border-neutral-200 print:py-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-subtle-foreground print:text-[10px]">
                    <FileText
                      className="size-3.5 text-subtle-foreground print:size-3"
                      aria-hidden="true"
                    />
                    <span>{paper.venue}</span>
                  </span>
                  <span className="font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px] print:text-neutral-600">
                    {formatShortDate(paper.date)}
                  </span>
                </div>

                <a
                  href={paper.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-2 flex items-start justify-between gap-3 print:mt-1"
                >
                  <h2 className="text-base font-semibold tracking-[-0.015em] text-foreground group-hover:underline print:text-[11.5px]">
                    {paper.title}
                  </h2>
                  <ArrowUpRight
                    className="mt-1 size-4 shrink-0 text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 print:hidden"
                    aria-hidden="true"
                  />
                </a>

                <p className="mt-2 text-sm leading-relaxed text-muted-foreground print:mt-1 print:text-[10.5px] print:leading-snug print:text-neutral-700">
                  {paper.abstract}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 print:mt-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-subtle-foreground print:text-[10px] print:text-neutral-600">
                      {paper.authors.join(", ")}
                    </span>
                    <a
                      href={paper.pdfPath}
                      download
                      data-print-hidden="true"
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-link hover:underline print:hidden"
                    >
                      <Download className="size-3" aria-hidden="true" />
                      <span>PDF</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {paper.tags.map((itemTag) => {
                      const normalized = itemTag.toLowerCase()
                      const active = tag === normalized
                      return (
                        <Link
                          key={itemTag}
                          to="/papers"
                          search={{ tag: active ? undefined : normalized }}
                          className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-medium transition-colors print:border print:border-neutral-300 print:bg-transparent print:px-1.5 print:text-[9px] print:text-neutral-700 ${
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

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5 font-mono text-xs text-subtle-foreground print:border-neutral-200 print:pt-2.5 print:text-[10px] print:text-neutral-600">
          <span>@{RESUME.handle}</span>
          <span>jomaelortizperez.com/papers</span>
        </footer>
      </div>
    </main>
  )
}
