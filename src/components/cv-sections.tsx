import {
  ArrowUpRight,
  GitPullRequest,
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
  ResumeConfig,
  SocialPlatform,
  WorkEntry,
} from "@/data/resume"
import { formatMonthYear } from "@/lib/date"
import type {
  GitHubShowcaseResult,
  OpenSourceContribution,
  PublicRepo,
} from "@/lib/github/types"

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

function languageDotClass(language: string | null): string {
  switch (language?.toLowerCase()) {
    case "typescript":
      return "bg-sky-500"
    case "qml":
      return "bg-emerald-500"
    case "go":
      return "bg-cyan-500"
    case "python":
      return "bg-amber-500"
    case "solidity":
      return "bg-violet-500"
    case "rust":
      return "bg-orange-500"
    default:
      return "bg-muted-foreground/60"
  }
}

function SectionHeading({
  children,
  trailing,
}: {
  readonly children: string
  readonly trailing?: React.ReactNode
}) {
  return (
    <div className="mb-3.5 flex items-center justify-between gap-3 print:mb-2">
      <h2 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase print:text-[10px] print:text-neutral-600">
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
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem] print:text-xl">
              {resume.name}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px] print:text-[11px] print:leading-snug print:text-neutral-700">
              {resume.headline}
            </p>
          </div>

          <a
            href={resume.locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground print:text-[10.5px] print:text-neutral-700"
          >
            <MapPin className="size-3.5 shrink-0 print:size-3" />
            <span>{resume.location}</span>
          </a>

          <div
            data-print-hidden="true"
            className="flex flex-wrap items-center gap-1.5 pt-1.5 print:hidden"
          >
            <Button
              variant="outline"
              size="sm"
              asChild
              className="glass-panel h-8 rounded-full px-3 text-xs font-medium text-foreground/90 hover:text-foreground"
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
                className="glass-panel h-8 rounded-full px-3 text-xs font-medium text-foreground/90 hover:text-foreground"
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
          width={96}
          height={96}
          className="size-20 shrink-0 rounded-2xl object-cover shadow-sm ring-1 ring-white/80 sm:size-24 dark:ring-white/15 print:size-16 print:rounded-xl print:shadow-none print:ring-neutral-200"
        />
      </div>

      <p className="text-sm leading-relaxed text-foreground/85 print:text-[11px] print:leading-snug print:text-neutral-800">
        {resume.summary}
      </p>

      <Separator className="bg-border/70 print:bg-neutral-200" />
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
      <div className="space-y-4 print:space-y-2.5">
        {entries.map((entry) => (
          <article
            key={`${entry.company}-${entry.title}`}
            className="glass-panel rounded-2xl p-4 sm:p-5 print:rounded-none print:border-0 print:p-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[15px] font-semibold tracking-tight text-foreground transition-colors hover:underline print:text-xs"
                >
                  <span>{entry.company}</span>
                  <ArrowUpRight
                    className="size-3.5 text-muted-foreground opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 print:hidden"
                    aria-hidden="true"
                  />
                </a>
                {entry.badges.map((badge) => (
                  <Badge
                    key={badge}
                    variant="secondary"
                    className="h-5 rounded-full border border-border/60 px-2 text-[11px] font-medium print:h-4 print:border-neutral-300 print:bg-transparent print:px-1.5 print:text-[9.5px] print:text-neutral-700"
                  >
                    {badge}
                  </Badge>
                ))}
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums print:text-[10px] print:text-neutral-600">
                {entry.start} - {entry.end}
              </span>
            </div>

            <p className="mt-1 text-sm font-medium text-foreground/85 print:mt-0.5 print:text-[11px] print:text-neutral-800">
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

function ShowcaseStatusBadge({
  status,
}: {
  readonly status: GitHubShowcaseResult["kind"]
}) {
  switch (status) {
    case "live":
      return (
        <span
          data-print-hidden="true"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-300 print:hidden"
        >
          <span
            className="size-1.5 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          Live
        </span>
      )
    case "fallback":
      return (
        <span
          data-print-hidden="true"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/80 px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground print:hidden"
        >
          <span
            className="size-1.5 rounded-full bg-muted-foreground/60"
            aria-hidden="true"
          />
          Fallback
        </span>
      )
    default: {
      const _exhaustive: never = status
      return _exhaustive
    }
  }
}

export function OpenSourceSection({
  contributions,
  status,
}: {
  readonly contributions: readonly OpenSourceContribution[]
  readonly status: GitHubShowcaseResult["kind"]
}) {
  if (contributions.length === 0) {
    return null
  }

  return (
    <section aria-label="Open source contributions">
      <SectionHeading trailing={<ShowcaseStatusBadge status={status} />}>
        Open Source
      </SectionHeading>
      <div className="space-y-3 print:space-y-2">
        {contributions.map((contribution) => (
          <a
            key={contribution.id}
            href={contribution.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card group block rounded-2xl p-4 sm:px-5 print:rounded-lg print:p-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <GitPullRequest
                  className="size-3.5 text-emerald-600 dark:text-emerald-400 print:size-3 print:text-neutral-700"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-medium text-foreground/80 print:text-[10.5px]">
                  {contribution.repo}
                </span>
                <Badge
                  variant="outline"
                  className="h-5 rounded-full px-2 font-mono text-[11px] tabular-nums print:h-4 print:border-neutral-300 print:px-1.5 print:text-[9.5px]"
                >
                  #{contribution.number}
                </Badge>
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums print:text-[10px] print:text-neutral-600">
                {formatMonthYear(contribution.mergedAt)}
              </span>
            </div>

            <div className="mt-2 flex items-start justify-between gap-3 print:mt-1">
              <h3 className="text-sm font-semibold tracking-tight text-foreground group-hover:underline print:text-[11px]">
                {contribution.title}
              </h3>
              <ArrowUpRight
                className="mt-0.5 size-3.5 shrink-0 text-muted-foreground opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 print:hidden"
                aria-hidden="true"
              />
            </div>

            {contribution.summary !== undefined &&
            contribution.summary.length > 0 ? (
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground print:mt-0.5 print:text-[10.5px] print:leading-snug print:text-neutral-700">
                {contribution.summary}
              </p>
            ) : null}
          </a>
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
        {repos.map((repo) => {
          const summary = repo.note ?? repo.description
          return (
            <a
              key={repo.slug}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card group flex flex-col justify-between gap-3 rounded-2xl p-4 print:gap-1.5 print:rounded-lg print:p-2.5"
            >
              <div className="space-y-1.5 print:space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold tracking-tight text-foreground group-hover:underline print:text-[11px]">
                      {repo.name}
                    </h3>
                    <p className="truncate font-mono text-[11px] text-muted-foreground print:text-[9.5px]">
                      {repo.slug}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {repo.stars > 0 ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground tabular-nums print:text-[10px]">
                        <Star className="size-3" aria-hidden="true" />
                        {repo.stars}
                      </span>
                    ) : null}
                    <ArrowUpRight
                      className="size-3.5 text-muted-foreground opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 print:hidden"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {summary.length > 0 ? (
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-[13px] print:text-[10px] print:leading-snug print:text-neutral-700">
                    {summary}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {repo.language !== null ? (
                  <span className="inline-flex items-center gap-1.5 pr-1 font-mono text-[11px] text-foreground/80 print:text-[9.5px]">
                    <span
                      className={`size-2 rounded-full ${languageDotClass(repo.language)}`}
                      aria-hidden="true"
                    />
                    {repo.language}
                  </span>
                ) : null}

                {repo.topics.slice(0, 3).map((topic) => (
                  <Badge
                    key={topic}
                    variant="secondary"
                    className="h-5 rounded-full border border-border/60 px-2 font-mono text-[10px] font-normal text-muted-foreground print:h-4 print:border-neutral-300 print:bg-transparent print:px-1.5 print:text-[9px]"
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
      <div className="glass-panel divide-y divide-border/60 rounded-2xl print:divide-neutral-200 print:rounded-none print:border-0">
        {entries.map((entry) => (
          <div
            key={`${entry.school}-${entry.degree}`}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 p-4 sm:px-5 print:px-0 print:py-1.5"
          >
            <div className="min-w-0">
              <h3 className="text-sm font-semibold tracking-tight text-foreground print:text-[11px]">
                {entry.school}
              </h3>
              <p className="mt-0.5 text-sm text-muted-foreground print:mt-0 print:text-[10.5px] print:text-neutral-700">
                {entry.degree}
              </p>
            </div>
            <span className="font-mono text-xs text-muted-foreground tabular-nums print:text-[10px] print:text-neutral-600">
              {entry.start} - {entry.end}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function SkillsSection({
  skills,
}: {
  readonly skills: readonly string[]
}) {
  return (
    <section aria-label="Skills">
      <SectionHeading>Skills</SectionHeading>
      <div className="flex flex-wrap gap-1.5 print:gap-1">
        {skills.map((skill) => (
          <Badge
            key={skill}
            variant="secondary"
            className="glass-panel h-7 rounded-full px-3 text-xs font-medium text-foreground/90 print:h-5 print:border print:border-neutral-300 print:px-2 print:text-[10px] print:text-neutral-800"
          >
            {skill}
          </Badge>
        ))}
      </div>
    </section>
  )
}
