import { SectionHeading } from "@/components/cv-sections"
import { formatShortDate } from "@/lib/date"
import type {
  ContributionCalendar,
  ContributionLevel,
} from "@/lib/github/types"

const LEGEND_LEVELS: readonly ContributionLevel[] = [0, 1, 2, 3, 4]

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

export function ContributionTiles({
  calendar,
  username,
}: {
  readonly calendar: ContributionCalendar | null
  readonly username: string
}) {
  if (calendar === null) {
    return null
  }

  const profileUrl = `https://github.com/${encodeURIComponent(username)}`

  return (
    <section aria-label="Coding activity" className="print:break-inside-avoid">
      <SectionHeading
        trailing={
          <span className="font-mono text-xs text-subtle-foreground tabular-nums print:text-[10px] print:text-neutral-600">
            {calendar.totalContributions.toLocaleString("en-US")} contributions
            <span className="hidden sm:inline print:inline">
              {" "}
              · {calendar.activeDays} active days
            </span>
          </span>
        }
      >
        Coding Activity
      </SectionHeading>

      <div className="landify-card rounded-xl p-4 print:rounded-lg print:p-2.5">
        <div className="overflow-x-auto pb-1">
          <div
            role="img"
            aria-label={`${calendar.totalContributions} GitHub contributions across ${calendar.activeDays} active days`}
            className="inline-flex min-w-full gap-[3px]"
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
                      className={`size-[10px] rounded-[2.5px] ${tileClassForLevel(day.level)}`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-subtle-foreground print:mt-2 print:text-[9.5px]">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono transition-colors hover:text-foreground"
          >
            github.com/{username}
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
