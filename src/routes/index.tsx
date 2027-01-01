import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowRight, FileText } from "lucide-react"

import { ContributionTiles } from "@/components/contribution-tiles"
import {
  CvHeader,
  EducationSection,
  OpenSourceSection,
  ProjectsSection,
  SectionHeading,
  WorkSection,
} from "@/components/cv-sections"
import { PAPERS, sortPapersByDate } from "@/data/papers"
import { RESUME, partitionShowcaseRepos } from "@/data/resume"
import { formatShortDate } from "@/lib/date"
import { getGitHubShowcase } from "@/server/github"

export const Route = createFileRoute("/")({
  loader: () => getGitHubShowcase(),
  component: CvPage,
})

const RECENT_PAPERS = sortPapersByDate(PAPERS).slice(0, 2)

function CvPage() {
  const showcase = Route.useLoaderData()
  const { workEntries, standaloneRepos } = partitionShowcaseRepos(
    RESUME.work,
    showcase.repos
  )

  return (
    <main className="mx-auto max-w-[720px] px-5 pt-8 pb-12 sm:px-0 sm:pt-14 sm:pb-18 print:max-w-none print:px-0 print:py-0">
      <div className="space-y-10 print:space-y-4">
        <CvHeader resume={RESUME} />

        <WorkSection entries={workEntries} />

        <OpenSourceSection
          contributions={showcase.contributions}
          githubUrl="https://github.com/0xjoma"
        />

        <ProjectsSection repos={standaloneRepos} />

        <ContributionTiles
          calendar={showcase.calendar}
          username={RESUME.githubUsername}
        />

        <EducationSection entries={RESUME.education} />

        {RECENT_PAPERS.length > 0 ? (
          <section
            aria-label="Academic papers"
            className="print:break-inside-avoid"
          >
            <SectionHeading
              trailing={
                <Link
                  to="/papers"
                  search={{}}
                  data-print-hidden="true"
                  className="group inline-flex items-center gap-1 text-sm font-medium text-link hover:underline print:hidden"
                >
                  <span>View all</span>
                  <ArrowRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              }
            >
              Papers
            </SectionHeading>

            <div>
              {RECENT_PAPERS.map((paper) => (
                <a
                  key={paper.id}
                  href={paper.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block border-b border-border py-4 first:pt-0 last:border-b-0 last:pb-0 print:border-neutral-200 print:py-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-subtle-foreground print:text-[10px]">
                      <FileText className="size-3" aria-hidden="true" />
                      <span>{paper.venue}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px] print:text-neutral-600">
                      {formatShortDate(paper.date)}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-sm font-semibold tracking-[-0.01em] text-foreground group-hover:underline print:mt-1 print:text-[11px]">
                    {paper.title}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground print:mt-0.5 print:line-clamp-none print:text-[10.5px] print:leading-snug print:text-neutral-700">
                    {paper.abstract}
                  </p>
                </a>
              ))}
            </div>
          </section>
        ) : null}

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
