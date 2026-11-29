import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowRight, BookOpen } from "lucide-react"

import { ContributionTiles } from "@/components/contribution-tiles"
import {
  CvHeader,
  EducationSection,
  OpenSourceSection,
  ProjectsSection,
  SectionHeading,
  WorkSection,
  XMark,
} from "@/components/cv-sections"
import { FEED_ITEMS } from "@/data/feed"
import type { FeedItem } from "@/data/feed"
import { RESUME } from "@/data/resume"
import { formatShortDate } from "@/lib/date"
import { getGitHubShowcase } from "@/server/github"

export const Route = createFileRoute("/")({
  loader: () => getGitHubShowcase(),
  component: CvPage,
})

function FeedSourceMeta({ item }: { readonly item: FeedItem }) {
  switch (item.kind) {
    case "x":
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-subtle-foreground">
          <XMark className="size-3" />
          <span>{item.handle}</span>
        </span>
      )
    case "article":
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-subtle-foreground">
          <BookOpen className="size-3" aria-hidden="true" />
          <span>{item.publication}</span>
        </span>
      )
    default: {
      const _exhaustive: never = item
      return _exhaustive
    }
  }
}

const RECENT_FEED_ITEMS: readonly FeedItem[] = [...FEED_ITEMS]
  .sort((left, right) => right.date.localeCompare(left.date))
  .slice(0, 2)

function CvPage() {
  const showcase = Route.useLoaderData()

  return (
    <main className="mx-auto max-w-[720px] px-5 pt-8 pb-12 sm:px-0 sm:pt-14 sm:pb-18 print:max-w-none print:px-0 print:py-0">
      <div className="space-y-10 print:space-y-4">
        <CvHeader resume={RESUME} />

        <WorkSection entries={RESUME.work} />

        <OpenSourceSection
          repos={RESUME.openSourceRepos}
          contributions={showcase.contributions}
          githubUrl="https://github.com/0xjoma"
        />

        <ProjectsSection repos={showcase.repos} />

        <ContributionTiles
          calendar={showcase.calendar}
          username={RESUME.githubUsername}
        />

        <EducationSection entries={RESUME.education} />

        <section
          aria-label="Recent reading and X notes"
          data-print-hidden="true"
          className="print:hidden"
        >
          <SectionHeading
            trailing={
              <Link
                to="/feed"
                search={{ kind: "all" }}
                className="group inline-flex items-center gap-1 text-sm font-medium text-link hover:underline"
              >
                <span>View all</span>
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            }
          >
            Reading &amp; X Feed
          </SectionHeading>

          <div>
            {RECENT_FEED_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 border-b border-border py-3.5 first:pt-0 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0 space-y-1">
                  <h3 className="text-sm font-semibold tracking-[-0.01em] text-foreground group-hover:underline">
                    {item.title}
                  </h3>
                  <FeedSourceMeta item={item} />
                </div>

                <span className="shrink-0 font-mono text-xs text-subtle-foreground tabular-nums">
                  {formatShortDate(item.date)}
                </span>
              </a>
            ))}
          </div>
        </section>

        <footer
          data-print-hidden="true"
          className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5 font-mono text-xs text-subtle-foreground print:hidden"
        >
          <span>@{RESUME.handle}</span>
          <span>jomaelortizperez.com</span>
        </footer>
      </div>
    </main>
  )
}
