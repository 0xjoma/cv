import {
  ArrowUpRight,
  FolderGit2,
  GitBranch,
  Globe,
  Mail,
  MapPin,
  Star,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type {
  EducationEntry,
  OpenSourceRepo,
  ResumeConfig,
  SocialPlatform,
  WorkEntry,
} from "@/data/resume"
import { formatMonthYear } from "@/lib/date"
import type { OpenSourceContribution, PublicRepo } from "@/lib/github/types"

export function GitHubMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.18-.02-2.14-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.78 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

export function XMark({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  )
}

export function SocialIcon({
  platform,
  className = "size-4",
}: {
  readonly platform: SocialPlatform
  readonly className?: string
}) {
  switch (platform) {
    case "github":
      return <GitHubMark className={className} />
    case "x":
      return <XMark className={className} />
    case "website":
      return <Globe className={className} aria-hidden="true" />
    default: {
      const _exhaustive: never = platform
      return _exhaustive
    }
  }
}

export function SectionHeading({
  children,
  trailing,
}: {
  readonly children: string
  readonly trailing?: React.ReactNode
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 print:mb-2">
      <h2 className="text-xs font-semibold tracking-[0.06em] text-subtle-foreground uppercase print:text-[10px] print:text-neutral-600">
        {children}
      </h2>
      {trailing}
    </div>
  )
}

function formatPrintHost(url: string): string {
  try {
    const parsed = new URL(url)
    const path = parsed.pathname.replace(/\/$/, "")
    return `${parsed.hostname.replace(/^www\./, "")}${path}`
  } catch {
    return url
  }
}

export function CvHeader({ resume }: { readonly resume: ResumeConfig }) {
  return (
    <header className="space-y-5 print:space-y-2.5">
      <div className="flex items-start justify-between gap-5 print:gap-4">
        <div className="min-w-0 flex-1 space-y-2 print:space-y-1">
          <div className="space-y-1.5 print:space-y-0.5">
            <h1 className="text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-foreground sm:text-[32px] print:text-xl">
              {resume.name}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base print:text-[11px] print:leading-snug print:text-neutral-700">
              {resume.headline}
            </p>
          </div>

          <a
            href={resume.locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-subtle-foreground transition-colors hover:text-foreground print:text-[10.5px] print:text-neutral-700"
          >
            <MapPin
              className="size-3.5 shrink-0 text-subtle-foreground print:size-3"
              aria-hidden="true"
            />
            <span>{resume.location}</span>
          </a>

          <div className="hidden flex-wrap items-center gap-x-2.5 gap-y-0.5 pt-0.5 font-mono text-[10px] text-neutral-700 print:flex">
            <span>{resume.email}</span>
            {resume.socials.map((social) => (
              <span key={social.platform} className="inline-flex gap-2.5">
                <span aria-hidden="true">·</span>
                <span>{formatPrintHost(social.url)}</span>
              </span>
            ))}
          </div>
        </div>

        <img
          src={resume.avatarUrl}
          alt={resume.name}
          width={84}
          height={84}
          className="size-16 shrink-0 rounded-2xl border border-border object-cover sm:size-[84px] print:size-16 print:rounded-xl print:border-neutral-200"
        />
      </div>

      <div
        data-print-hidden="true"
        className="flex flex-wrap items-center gap-2 print:hidden"
      >
        <Button
          variant="outline"
          size="sm"
          asChild
          className="h-8 rounded-lg border-border bg-background px-2.5 text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(19,19,22,0.06)] hover:bg-secondary dark:border-border dark:bg-card dark:hover:bg-secondary"
        >
          <a
            href={`mailto:${resume.email}`}
            aria-label={`Email ${resume.name}`}
          >
            <Mail className="size-3.5" aria-hidden="true" />
            <span>Email</span>
          </a>
        </Button>

        {resume.socials.map((social) => (
          <Button
            key={social.platform}
            variant="outline"
            size="sm"
            asChild
            className="h-8 rounded-lg border-border bg-background px-2.5 text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(19,19,22,0.06)] hover:bg-secondary dark:border-border dark:bg-card dark:hover:bg-secondary"
          >
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.label} (${social.handle})`}
            >
              <SocialIcon platform={social.platform} className="size-3.5" />
              <span>{social.label}</span>
            </a>
          </Button>
        ))}
      </div>

      <p className="text-sm leading-relaxed text-foreground sm:text-base print:text-[11px] print:leading-snug print:text-neutral-800">
        {resume.summary}
      </p>

      <Separator className="bg-border print:bg-neutral-200" />
    </header>
  )
}

export function WorkSection({
  entries,
}: {
  readonly entries: readonly WorkEntry[]
}) {
  return (
    <section aria-label="Work experience">
      <SectionHeading>Work Experience</SectionHeading>
      <div className="space-y-5 print:space-y-2.5">
        {entries.map((entry) => (
          <article
            key={`${entry.company}-${entry.title}`}
            className="border-b border-border pb-5 last:border-b-0 last:pb-0 print:border-neutral-200 print:pb-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-semibold tracking-[-0.015em] text-foreground transition-colors hover:underline print:text-xs"
                >
                  {entry.company}
                </a>
                {entry.badges.map((badge) => (
                  <Badge
                    key={badge}
                    variant="secondary"
                    className="rounded-lg bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground print:border print:border-neutral-300 print:bg-transparent print:px-1.5 print:text-[9.5px] print:text-neutral-700"
                  >
                    {badge}
                  </Badge>
                ))}
              </div>
              <span className="font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px] print:text-neutral-600">
                {entry.start} - {entry.end}
              </span>
            </div>

            <p className="mt-1.5 text-sm font-medium text-foreground print:mt-0.5 print:text-[11px] print:text-neutral-800">
              {entry.title}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground print:mt-1 print:text-[10.5px] print:leading-snug print:text-neutral-700">
              {entry.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

type OpenSourceListItem =
  | {
      readonly kind: "repo"
      readonly id: string
      readonly date: string
      readonly repo: OpenSourceRepo
    }
  | {
      readonly kind: "pr"
      readonly id: string
      readonly date: string
      readonly contribution: OpenSourceContribution
    }

function sortOpenSourceItems(
  repos: readonly OpenSourceRepo[],
  contributions: readonly OpenSourceContribution[]
): readonly OpenSourceListItem[] {
  const items: OpenSourceListItem[] = [
    ...repos.map((repo): OpenSourceListItem => ({
      kind: "repo",
      id: repo.slug,
      date: repo.publishedAt,
      repo,
    })),
    ...contributions.map((contribution): OpenSourceListItem => ({
      kind: "pr",
      id: contribution.id,
      date: contribution.mergedAt,
      contribution,
    })),
  ]

  return items.sort((left, right) => {
    const diff = Date.parse(right.date) - Date.parse(left.date)
    if (diff !== 0) {
      return diff
    }
    return left.id.localeCompare(right.id)
  })
}

function OpenSourceCard({ item }: { readonly item: OpenSourceListItem }) {
  let href: string
  let label: string
  let meta: string
  let date: string
  let title: string
  let summary: string | undefined
  let icon: React.ReactNode

  switch (item.kind) {
    case "repo":
      href = item.repo.url
      label = item.repo.slug
      meta = item.repo.license
      date = item.repo.publishedAt
      title = item.repo.title
      summary = item.repo.summary
      icon = (
        <FolderGit2
          className="size-3.5 text-foreground print:size-3 print:text-neutral-700"
          aria-hidden="true"
        />
      )
      break
    case "pr":
      href = item.contribution.url
      label = item.contribution.repo
      meta = `#${item.contribution.number}`
      date = item.contribution.mergedAt
      title = item.contribution.title
      summary = item.contribution.summary
      icon = (
        <GitBranch
          className="size-3.5 text-foreground print:size-3 print:text-neutral-700"
          aria-hidden="true"
        />
      )
      break
    default: {
      const _exhaustive: never = item
      return _exhaustive
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="landify-card group block rounded-xl px-4 py-3.5 print:rounded-lg print:p-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {icon}
          <span className="font-mono text-xs font-medium text-foreground print:text-[10.5px]">
            {label}
          </span>
          <span className="font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px]">
            {meta}
          </span>
        </div>
        <span className="font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px] print:text-neutral-600">
          {formatMonthYear(date)}
        </span>
      </div>

      <h3 className="mt-1.5 text-sm font-semibold tracking-[-0.01em] text-foreground group-hover:underline print:mt-1 print:text-[11px]">
        {title}
      </h3>

      {summary !== undefined && summary.length > 0 ? (
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground print:mt-0.5 print:text-[10.5px] print:leading-snug print:text-neutral-700">
          {summary}
        </p>
      ) : null}
    </a>
  )
}

export function OpenSourceSection({
  repos = [],
  contributions,
  githubUrl,
}: {
  readonly repos?: readonly OpenSourceRepo[]
  readonly contributions: readonly OpenSourceContribution[]
  readonly githubUrl: string
}) {
  const items = sortOpenSourceItems(repos, contributions)
  if (items.length === 0) {
    return null
  }

  return (
    <section aria-label="Open source contributions">
      <SectionHeading
        trailing={
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-print-hidden="true"
            className="inline-flex items-center gap-1 text-sm font-medium text-link hover:underline print:hidden"
          >
            <span>{formatPrintHost(githubUrl)}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        }
      >
        Open Source
      </SectionHeading>
      <div className="space-y-3 print:space-y-2">
        {items.map((item) => (
          <OpenSourceCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  )
}

export function ProjectsSection({
  repos,
}: {
  readonly repos: readonly PublicRepo[]
}) {
  if (repos.length === 0) {
    return null
  }

  return (
    <section aria-label="Selected projects">
      <SectionHeading>Projects</SectionHeading>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
        {repos.map((repo) => {
          const summary = repo.note ?? repo.description
          return (
            <a
              key={repo.slug}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="landify-card group flex flex-col justify-between gap-3 rounded-xl p-4 print:gap-1.5 print:rounded-lg print:p-2.5"
            >
              <div className="space-y-1.5 print:space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold tracking-[-0.01em] text-foreground group-hover:underline print:text-[11px]">
                      {repo.name}
                    </h3>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-subtle-foreground print:text-[9.5px]">
                      {repo.slug}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {repo.stars > 0 ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px]">
                        <Star className="size-3" aria-hidden="true" />
                        {repo.stars}
                      </span>
                    ) : null}
                    <ArrowUpRight
                      className="size-3.5 text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 print:hidden"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {summary.length > 0 ? (
                  <p className="text-sm leading-relaxed text-muted-foreground print:text-[10px] print:leading-snug print:text-neutral-700">
                    {summary}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {repo.language !== null ? (
                  <span className="pr-1 font-mono text-[11px] font-medium text-foreground print:text-[9.5px]">
                    {repo.language}
                  </span>
                ) : null}

                {repo.topics.slice(0, 3).map((topic) => (
                  <Badge
                    key={topic}
                    variant="secondary"
                    className="rounded-lg bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground print:border print:border-neutral-300 print:bg-transparent print:px-1.5 print:text-[9px]"
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}

export function EducationSection({
  entries,
}: {
  readonly entries: readonly EducationEntry[]
}) {
  return (
    <section aria-label="Education">
      <SectionHeading>Education</SectionHeading>
      <div className="space-y-3.5 print:space-y-1.5">
        {entries.map((entry) => (
          <div
            key={`${entry.school}-${entry.degree}`}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border pb-3.5 last:border-b-0 last:pb-0 print:border-neutral-200 print:pb-1.5"
          >
            <div className="min-w-0">
              <h3 className="text-sm font-semibold tracking-[-0.01em] text-foreground print:text-[11px]">
                {entry.school}
              </h3>
              <p className="mt-0.5 text-sm text-muted-foreground print:mt-0 print:text-[10.5px] print:text-neutral-700">
                {entry.degree}
              </p>
            </div>
            <span className="font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px] print:text-neutral-600">
              {entry.start} - {entry.end}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
