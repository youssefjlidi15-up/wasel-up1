import { AppState, Habit } from '../types';
import { getDayStats, getEligibleHabitsForDate } from '../data/seed';
import { getDateOffsetKey } from './storage';

/**
 * «العادة التي تجرّ باقي العادات» — which habit's completion is associated
 * with completing the rest of the day. Purely observational: we compare,
 * for each habit, the average completion of the OTHER habits on days the
 * habit was done vs days it was not. No causation is claimed.
 *
 * Guardrails: at least MIN_DAYS days with eligible habits, and at least
 * MIN_GROUP days in each group (done / not done) for a habit to qualify.
 */
export const INSIGHT_MIN_DAYS = 14;
export const INSIGHT_MIN_GROUP = 4;
const LOOKBACK_DAYS = 90;

export interface HabitInsight {
  habit: Habit;
  /** % of other habits completed on days this habit was done (0-100). */
  withPct: number;
  /** % of other habits completed on days this habit was not done (0-100). */
  withoutPct: number;
  /** Days this habit was done / not done within the sample. */
  daysWith: number;
  daysWithout: number;
  /** Total days analysed. */
  sampleDays: number;
  /** The other habit most often completed alongside, if any stands out. */
  companion?: { habit: Habit; pct: number };
}

export type InsightResult =
  | { status: 'ready'; insight: HabitInsight }
  | { status: 'collecting'; sampleDays: number; daysLeft: number }
  | { status: 'no-pattern'; sampleDays: number };

interface DayRow {
  key: string;
  eligible: Habit[];
  doneIds: Set<string>;
}

function collectDays(state: AppState): DayRow[] {
  const rows: DayRow[] = [];
  // Strictly past days only: today is still in progress and would skew rates.
  for (let d = 1; d <= LOOKBACK_DAYS; d++) {
    const key = getDateOffsetKey(d);
    const eligible = getEligibleHabitsForDate(state.habits, key, true).filter(
      // Creation day only counts if the habit was actually done that day
      // (same convention as the analytics view).
      (h) => key > h.createdAt || Boolean(h.history[key])
    );
    if (eligible.length < 2) continue;
    rows.push({
      key,
      eligible,
      doneIds: new Set(eligible.filter((h) => h.history[key]).map((h) => h.id)),
    });
  }
  return rows;
}

export function computeHabitInsight(state: AppState): InsightResult {
  const rows = collectDays(state);
  const sampleDays = rows.length;
  if (sampleDays < INSIGHT_MIN_DAYS) {
    return { status: 'collecting', sampleDays, daysLeft: INSIGHT_MIN_DAYS - sampleDays };
  }

  let best: HabitInsight | null = null;
  for (const habit of state.habits) {
    let withSum = 0;
    let withCount = 0;
    let withoutSum = 0;
    let withoutCount = 0;
    const companionDone = new Map<string, number>();
    for (const row of rows) {
      if (!row.eligible.some((h) => h.id === habit.id)) continue;
      const others = row.eligible.filter((h) => h.id !== habit.id);
      if (others.length === 0) continue;
      const otherRate = others.filter((h) => row.doneIds.has(h.id)).length / others.length;
      if (row.doneIds.has(habit.id)) {
        withSum += otherRate;
        withCount++;
        for (const o of others) {
          if (row.doneIds.has(o.id)) companionDone.set(o.id, (companionDone.get(o.id) ?? 0) + 1);
        }
      } else {
        withoutSum += otherRate;
        withoutCount++;
      }
    }
    if (withCount < INSIGHT_MIN_GROUP || withoutCount < INSIGHT_MIN_GROUP) continue;
    const withPct = Math.round((withSum / withCount) * 100);
    const withoutPct = Math.round((withoutSum / withoutCount) * 100);
    const lift = withPct - withoutPct;
    if (lift <= 0) continue;
    if (best && lift <= best.withPct - best.withoutPct) continue;

    let companion: HabitInsight['companion'];
    for (const [id, count] of companionDone) {
      const pct = Math.round((count / withCount) * 100);
      const other = state.habits.find((h) => h.id === id);
      if (other && (!companion || pct > companion.pct)) companion = { habit: other, pct };
    }
    best = {
      habit,
      withPct,
      withoutPct,
      daysWith: withCount,
      daysWithout: withoutCount,
      sampleDays,
      companion: companion && companion.pct >= 50 ? companion : undefined,
    };
  }

  return best ? { status: 'ready', insight: best } : { status: 'no-pattern', sampleDays };
}

export interface WeekStats {
  daysCounted: number;
  workoutSessions: number;
  /** Speaking minutes come from IndexedDB takes; filled in by the caller. */
  speakingMinutes: number;
}

/** Last 7 days including today. */
export function computeWeekStats(state: AppState): Omit<WeekStats, 'speakingMinutes'> {
  let daysCounted = 0;
  const weekKeys = new Set<string>();
  for (let d = 0; d < 7; d++) {
    const key = getDateOffsetKey(d);
    weekKeys.add(key);
    if (getDayStats(state.habits, key, true, state.lightDays).qualified) daysCounted++;
  }
  const workoutSessions = state.workoutLogs.filter((w) => weekKeys.has(w.date)).length;
  return { daysCounted, workoutSessions };
}

/** Consecutive qualified days since Ramadan mode was switched on (incl. today if qualified). */
export function ramadanStreak(state: AppState): number {
  const startedAt = state.ramadanMode?.startedAt;
  if (!state.ramadanMode?.enabled || !startedAt) return 0;
  let streak = 0;
  for (let d = 0; d <= 60; d++) {
    const key = getDateOffsetKey(d);
    if (key < startedAt) break;
    const stats = getDayStats(state.habits, key, true, state.lightDays);
    if (stats.qualified) streak++;
    else if (d === 0) continue; // today still in progress
    else break;
  }
  return streak;
}
