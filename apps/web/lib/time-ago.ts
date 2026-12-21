import type { Text } from "@workspace/shared/i18n"

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
const WEEK_MS = 7 * DAY_MS

// Short form of how long ago something happened, e.g. 5m, 1h, 2d or 1w.
export function timeAgo(time: string, text: Text["timeAgo"]): string {
  const passed = Date.now() - new Date(time).getTime()
  if (passed < MINUTE_MS) return text.now
  const [unit, label] =
    passed < HOUR_MS
      ? [MINUTE_MS, text.minutes]
      : passed < DAY_MS
        ? [HOUR_MS, text.hours]
        : passed < WEEK_MS
          ? [DAY_MS, text.days]
          : [WEEK_MS, text.weeks]
  return label.replace("{count}", String(Math.floor(passed / unit)))
}
