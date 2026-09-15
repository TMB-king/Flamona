/* One answer to "how many days left?".

   The app used to work this out in three places, three different ways: the
   mock countdown floored the milliseconds to the exam's midnight, the
   dashboard rounded whole calendar days, and the Clock ceiled to the end of
   the day. On the same date that reads 27, 28 and 29 — three numbers for one
   exam. Everything now comes through here.

   The rule: a deadline runs to the END of its day. You still have the day
   itself, so on the exam morning the answer is 0 days left, not −1, and the
   live countdown's hours and minutes are the honest remainder of that span. */

/** Local midnight at the end of the target day, as a timestamp. */
export function deadlineAt(dateISO: string | null | undefined): number | null {
  if (!dateISO) return null;
  const day = String(dateISO).slice(0, 10);
  const t = Date.parse(day + "T23:59:59.999");
  return Number.isFinite(t) ? t : null;
}

/** Whole days left until the end of the target day. 0 on the day itself,
    negative once it has gone. */
export function daysUntil(dateISO: string | null | undefined, now: number = Date.now()): number | null {
  const end = deadlineAt(dateISO);
  if (end === null) return null;
  return Math.floor((end - now) / 86400000);
}

export interface Countdown { passed: boolean; d: number; h: number; m: number; s: number }

/** The same span, split for a ticking display. d always matches daysUntil. */
export function countdown(dateISO: string | null | undefined, now: number = Date.now()): Countdown | null {
  const end = deadlineAt(dateISO);
  if (end === null) return null;
  const left = Math.max(0, end - now);
  return {
    passed: left === 0,
    d: Math.floor(left / 86400000),
    h: Math.floor(left / 3600000) % 24,
    m: Math.floor(left / 60000) % 60,
    s: Math.floor(left / 1000) % 60,
  };
}
