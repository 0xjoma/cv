import { ArrowUpRight } from "lucide-react"

import { GitHubMark } from "@/components/cv-sections"
import { Badge } from "@/components/ui/badge"
import { formatShortDate, formatShortMonth } from "@/lib/date"
import type {
  ContributionCalendar,
  ContributionLevel,
  ContributionWeek,
} from "@/lib/github/types"

const LEGEND_LEVELS: readonly ContributionLevel[] = [0, 1, 2, 3, 4]
const GHOST_WEEKS = Array.from({ length: 24 }, (_, index) => index)
const GHOST_DAYS = Array.from({ length: 7 }, (_, index) => index)

function tileClassForLevel(level: ContributionLevel): string {
  switch (level) {
    case 0:
      return "tile-level-0"
    case 1:
      return "tile-level-1"
    case 2:
      return "tile-level-2"
    case 3:
      return "tile-level-3"
    case 4:
      return "tile-level-4"
    default: {
      const _exhaustive: never = level
      return _exhaustive
    }
  }
}

function formatDayTooltip(count: number, date: string): string {
  const formattedDate = formatShortDate(date)
  if (count === 0) {
    return `No contributions on ${formattedDate}`
  }
  const unit = count === 1 ? "contribution" : "contributions"
  return `${count} ${unit} on ${formattedDate}`
}

function buildMonthMarkers(
  weeks: readonly ContributionWeek[]
): readonly (string | null)[] {
  const markers: (string | null)[] = []
  let lastMonth = ""
  let lastLabelIndex = -4

  for (let index = 0; index < weeks.length; index += 1) {
    const firstDate = weeks.at(index)?.days.at(0)?.date
    if (firstDate === undefined) {
      markers.push(null)
      continue
    }

    const month = formatShortMonth(firstDate)
    if (
      month.length > 0 &&
      month !== lastMonth &&
      index - lastLabelIndex >= 3
    ) {
      markers.push(month)
      lastMonth = month
      lastLabelIndex = index
    } else {
      markers.push(null)
    }
  }

  return markers
}

export function ContributionTiles({
  calendar,
  username,
}: {
  readonly calendar: ContributionCalendar | null
  readonly username: string
}) {
  const profileUrl = `https://github.com/${encodeURIComponent(username)}`

  if (calendar === null) {
    return (
      <section
        aria-label="Coding activity"
        data-print-hidden="true"
        className="print:hidden"
      >
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <h2 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Coding Activity
          </h2>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <GitHubMark className="size-3.5" />
            <span>@{username}</span>
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </a>
        </div>

        <div className="glass-panel relative overflow-hidden rounded-2xl p-4 sm:p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none flex gap-[3px] overflow-hidden [mask-image:linear-gradient(to_right,black,transparent)] opacity-45"
          >
            {GHOST_WEEKS.map((weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-[3px]">
                {GHOST_DAYS.map((dayIndex) => (
                  <span
                    key={dayIndex}
                    className="tile-level-0 size-[10px] rounded-[2.5px]"
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
              Set{" "}
              <code className="font-mono text-foreground/85">GITHUB_TOKEN</code>{" "}
              in the server environment to enable live 52-week coding activity
              tiles.
            </p>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-background"
            >
              <span>View GitHub profile</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    )
  }

  const monthMarkers = buildMonthMarkers(calendar.weeks)

  return (
    <section aria-label="Coding activity">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 print:mb-2">
        <h2 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase print:text-[10px] print:text-neutral-600">
          Coding Activity
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge
            variant="secondary"
            className="h-5 rounded-full border border-border/60 px-2 font-mono text-[10.5px] font-normal tabular-nums print:h-4 print:border-neutral-300 print:bg-transparent print:text-[9px]"
          >
            {calendar.totalContributions.toLocaleString("en-US")} contributions
          </Badge>
          <Badge
            variant="secondary"
            className="h-5 rounded-full border border-border/60 px-2 font-mono text-[10.5px] font-normal tabular-nums print:h-4 print:border-neutral-300 print:bg-transparent print:text-[9px]"
          >
            {calendar.activeDays} active days
          </Badge>
          <Badge
            variant="secondary"
            className="h-5 rounded-full border border-border/60 px-2 font-mono text-[10.5px] font-normal tabular-nums print:h-4 print:border-neutral-300 print:bg-transparent print:text-[9px]"
          >
            {calendar.longestStreak}d streak
          </Badge>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 sm:p-5 print:rounded-lg print:p-2.5">
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex min-w-full flex-col gap-1.5">
            <div className="flex gap-[3px]">
              {calendar.weeks.map((week, weekIndex) => {
                const label = monthMarkers.at(weekIndex) ?? null
                return (
                  <div
                    key={week.days.at(0)?.date ?? `month-${weekIndex}`}
                    className="h-3.5 w-[10px] shrink-0 overflow-visible font-mono text-[9.5px] leading-none text-muted-foreground"
                  >
                    {label !== null ? (
                      <span className="whitespace-nowrap">{label}</span>
                    ) : null}
                  </div>
                )
              })}
            </div>

            <div
              role="img"
              aria-label={`${calendar.totalContributions} GitHub contributions across ${calendar.activeDays} active days`}
              className="flex gap-[3px]"
            >
              {calendar.weeks.map((week, weekIndex) => (
                <div
                  key={week.days.at(0)?.date ?? `week-${weekIndex}`}
                  className={`flex flex-col gap-[3px] ${
                    weekIndex === 0 ? "justify-end" : "justify-start"
                  }`}
                >
                  {week.days.map((day) => {
                    const label = formatDayTooltip(day.count, day.date)
                    return (
                      <span
                        key={day.date}
                        title={label}
                        aria-label={label}
                        className={`size-[10px] rounded-[2.5px] transition-transform hover:scale-125 ${tileClassForLevel(day.level)}`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground print:mt-2 print:text-[9.5px]">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-foreground"
          >
            <GitHubMark className="size-3.5 print:size-3" />
            <span>github.com/{username}</span>
          </a>

          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <div className="flex items-center gap-[3px]">
              {LEGEND_LEVELS.map((level) => (
                <span
                  key={level}
                  aria-hidden="true"
                  className={`size-[10px] rounded-[2.5px] ${tileClassForLevel(level)}`}
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </div>
    </section>
  )
}
