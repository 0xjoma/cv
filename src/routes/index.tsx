import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react"

import { ContributionTiles } from "@/components/contribution-tiles"
import {
  CvHeader,
  EducationSection,
  OpenSourceSection,
  ProjectsSection,
  SkillsSection,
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
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <XMark className="size-3" />
          <span>{item.handle}</span>
        </span>
      )
    case "article":
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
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
    <main className="mx-auto max-w-[740px] px-5 pt-12 pb-28 sm:px-8 sm:pt-16 print:max-w-none print:px-0 print:py-0">
      <div className="space-y-10 print:space-y-4">
        <CvHeader resume={RESUME} />

        <WorkSection entries={RESUME.work} />

        <OpenSourceSection
          contributions={showcase.contributions}
          status={showcase.kind}
        />

        <ProjectsSection repos={showcase.repos} />

        <ContributionTiles
          calendar={showcase.calendar}
          username={RESUME.githubUsername}
        />

        <EducationSection entries={RESUME.education} />

        <SkillsSection skills={RESUME.skills} />

        <section
          aria-label="Recent reading and X notes"
          data-print-hidden="true"
          className="pt-2 print:hidden"
        >
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <h2 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Reading &amp; X Feed
            </h2>
            <Link
              to="/feed"
              search={{ kind: "all" }}
              className="group inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>View all</span>
              <ArrowRight
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RECENT_FEED_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card group flex flex-col justify-between gap-2.5 rounded-2xl p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <FeedSourceMeta item={item} />
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {formatShortDate(item.date)}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium tracking-tight text-foreground group-hover:underline">
                    {item.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
                  <span className="truncate">{item.author}</span>
                  <ArrowUpRight
                    className="size-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
              </a>
            ))}
          </div>
        </section>

        <footer
          data-print-hidden="true"
          className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-muted-foreground/80 print:hidden"
        >
          <span className="font-mono">@{RESUME.handle}</span>
          <span>
            Press <kbd className="font-mono text-foreground/80">⌘K</kbd> to
            search or print
          </span>
        </footer>
      </div>
    </main>
  )
}
