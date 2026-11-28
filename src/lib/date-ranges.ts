export const STORE_TIMEZONE = process.env.STORE_TIMEZONE || "Asia/Kolkata";

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number; // 0 = Sun, 1 = Mon, ... 6 = Sat
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }

  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour === "24" ? "0" : map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    weekday: WEEKDAY_MAP[map.weekday] ?? 0,
  };
}

/**
 * Converts a wall-clock midnight (00:00:00.000) in `timeZone` into a UTC Date.
 */
function zonedMidnightToUtc(
  year: number,
  month: number,
  day: number,
  timeZone: string
): Date {
  const utcGuess = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  const actual = getZonedParts(utcGuess, timeZone);
  const actualUtcMillis = Date.UTC(
    actual.year,
    actual.month - 1,
    actual.day,
    actual.hour,
    actual.minute,
    actual.second,
    0
  );
  const offsetMillis = actualUtcMillis - utcGuess.getTime();
  return new Date(utcGuess.getTime() - offsetMillis);
}

function addCalendarDays(
  year: number,
  month: number,
  day: number,
  deltaDays: number
): { year: number; month: number; day: number } {
  const d = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface RevenueDateRanges {
  timeZone: string;
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
  thisMonth: DateRange;
}

/**
 * Single source of truth for revenue aggregation date ranges in STORE_TIMEZONE.
 * Weeks start on Monday 00:00:00.000 in STORE_TIMEZONE.
 */
export function getRevenueDateRanges(
  now: Date = new Date(),
  timeZone: string = STORE_TIMEZONE
): RevenueDateRanges {
  const p = getZonedParts(now, timeZone);

  const todayStart = zonedMidnightToUtc(p.year, p.month, p.day, timeZone);
  const tomorrowCal = addCalendarDays(p.year, p.month, p.day, 1);
  const tomorrowStart = zonedMidnightToUtc(
    tomorrowCal.year,
    tomorrowCal.month,
    tomorrowCal.day,
    timeZone
  );

  const yesterdayCal = addCalendarDays(p.year, p.month, p.day, -1);
  const yesterdayStart = zonedMidnightToUtc(
    yesterdayCal.year,
    yesterdayCal.month,
    yesterdayCal.day,
    timeZone
  );

  // Days since Monday (Mon=0, Tue=1, ..., Sun=6)
  const daysSinceMonday = (p.weekday + 6) % 7;
  const thisMondayCal = addCalendarDays(p.year, p.month, p.day, -daysSinceMonday);
  const thisWeekStart = zonedMidnightToUtc(
    thisMondayCal.year,
    thisMondayCal.month,
    thisMondayCal.day,
    timeZone
  );

  const lastMondayCal = addCalendarDays(
    thisMondayCal.year,
    thisMondayCal.month,
    thisMondayCal.day,
    -7
  );
  const lastWeekStart = zonedMidnightToUtc(
    lastMondayCal.year,
    lastMondayCal.month,
    lastMondayCal.day,
    timeZone
  );

  const thisMonthStart = zonedMidnightToUtc(p.year, p.month, 1, timeZone);

  return {
    timeZone,
    today: { start: todayStart, end: tomorrowStart },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: tomorrowStart },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
    thisMonth: { start: thisMonthStart, end: tomorrowStart },
  };
}
