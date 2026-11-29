const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const MONTH_SHORT_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
})

function parseIsoDate(value: string): Date | null {
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00Z`
    : value
  const parsed = new Date(normalized)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatMonthYear(iso: string): string {
  const parsed = parseIsoDate(iso)
  return parsed === null ? iso : MONTH_YEAR_FORMATTER.format(parsed)
}

export function formatShortDate(iso: string): string {
  const parsed = parseIsoDate(iso)
  return parsed === null ? iso : SHORT_DATE_FORMATTER.format(parsed)
}

export function formatShortMonth(iso: string): string {
  const parsed = parseIsoDate(iso)
  return parsed === null ? "" : MONTH_SHORT_FORMATTER.format(parsed)
}
