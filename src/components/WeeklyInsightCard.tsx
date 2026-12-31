import React, { useEffect, useState } from 'react';
import { Link2, Share2 } from 'lucide-react';
import { AppState, Lang } from '../types';
import { calculateStreak } from '../data/seed';
import { computeHabitInsight, computeWeekStats } from '../utils/insights';
import { listTakes } from '../utils/recordingStore';
import { shareWeeklyCard } from '../utils/shareCard';
import { getDateOffsetKey } from '../utils/storage';

const COPY: Record<
  Lang,
  {
    title: string;
    keystone: string;
    sentence: (habit: string, withPct: number, withoutPct: number) => string;
    companion: (habit: string, pct: number) => string;
    sample: (days: number, withDays: number, withoutDays: number) => string;
    collecting: (daysLeft: number) => string;
    noPattern: string;
    share: string;
    shared: string;
    downloaded: string;
    highlight: (habit: string) => string;
  }
> = {
  ar: {
    title: 'تقريرك الأسبوعي',
    keystone: 'العادة التي تجرّ باقي عاداتك',
    sentence: (h, w, wo) =>
      `في الأيام التي أنجزت فيها «${h}»، أكملت ${w}% من باقي عاداتك — مقابل ${wo}% في الأيام التي لم تنجزها فيها.`,
    companion: (h, pct) => `وغالبًا ما ترافقها «${h}» (${pct}% من تلك الأيام).`,
    sample: (d, wd, wod) => `بناءً على آخر ${d} يومًا (${wd} يومًا أنجزتها، ${wod} يومًا لم تنجزها). ملاحظة من بياناتك، لا قاعدة مؤكدة.`,
    collecting: (n) =>
      `ما زلنا نجمع بياناتك لنكتشف العادة التي تجرّ باقي عاداتك. واصِل التسجيل ${n} ${n === 1 ? 'يومًا آخر' : 'أيام أخرى'} وستظهر هنا.`,
    noPattern:
      'بياناتك كافية، لكن لم تظهر بعد عادة واحدة ترتبط بوضوح بباقي عاداتك. واصِل، وسيُحدَّث هذا التقرير كل أسبوع.',
    share: 'شارك بطاقة أسبوعي',
    shared: 'تمت المشاركة ✓',
    downloaded: 'حُفظت الصورة، شاركها أين تشاء ✓',
    highlight: (h) => `«${h}» هي العادة التي تجرّ باقي عاداتي`,
  },
  en: {
    title: 'Your weekly report',
    keystone: 'The habit that pulls the others along',
    sentence: (h, w, wo) =>
      `On days you did “${h}”, you completed ${w}% of your other habits — versus ${wo}% on days you didn't.`,
    companion: (h, pct) => `“${h}” often came with it (${pct}% of those days).`,
    sample: (d, wd, wod) =>
      `Based on your last ${d} days (${wd} with it, ${wod} without). An observation from your data, not a proven rule.`,
    collecting: (n) =>
      `We're still collecting your data to find the habit that pulls the others along. Keep logging for ${n} more ${n === 1 ? 'day' : 'days'} and it will appear here.`,
    noPattern:
      'You have enough data, but no single habit clearly stands out yet. Keep going — this report updates weekly.',
    share: 'Share my week card',
    shared: 'Shared ✓',
    downloaded: 'Image saved — share it anywhere ✓',
    highlight: (h) => `“${h}” is the habit that pulls my others along`,
  },
  fr: {
    title: 'Votre rapport hebdomadaire',
    keystone: 'L’habitude qui entraîne les autres',
    sentence: (h, w, wo) =>
      `Les jours où vous avez fait « ${h} », vous avez accompli ${w} % de vos autres habitudes — contre ${wo} % les autres jours.`,
    companion: (h, pct) => `« ${h} » l’accompagnait souvent (${pct} % de ces jours).`,
    sample: (d, wd, wod) =>
      `D’après vos ${d} derniers jours (${wd} avec, ${wod} sans). Une observation tirée de vos données, pas une règle prouvée.`,
    collecting: (n) =>
      `Nous collectons encore vos données pour trouver l’habitude qui entraîne les autres. Continuez encore ${n} ${n === 1 ? 'jour' : 'jours'} et elle apparaîtra ici.`,
    noPattern:
      'Vos données suffisent, mais aucune habitude ne ressort clairement pour l’instant. Continuez — ce rapport se met à jour chaque semaine.',
    share: 'Partager ma carte de la semaine',
    shared: 'Partagé ✓',
    downloaded: 'Image enregistrée — partagez-la où vous voulez ✓',
    highlight: (h) => `« ${h} » est l’habitude qui entraîne les autres`,
  },
};

interface Props {
  state: AppState;
  lang: Lang;
}

/** Weekly report: habit-relationship insight + shareable week card. */
export const WeeklyInsightCard: React.FC<Props> = ({ state, lang }) => {
  const c = COPY[lang];
  const result = computeHabitInsight(state);
  const [speakingMinutes, setSpeakingMinutes] = useState(0);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let alive = true;
    void listTakes()
      .then((takes) => {
        if (!alive) return;
        const weekStart = getDateOffsetKey(6);
        const sec = takes
          .filter((tk) => tk.date >= weekStart)
          .reduce((a, tk) => a + tk.durationSec, 0);
        setSpeakingMinutes(Math.round(sec / 60));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const handleShare = async () => {
    const week = computeWeekStats(state);
    const { current } = calculateStreak(
      state.habits,
      state.user.graceDaysUsedThisWeek,
      state.lightDays
    );
    const how = await shareWeeklyCard(
      {
        streak: current,
        daysCounted: week.daysCounted,
        workoutSessions: week.workoutSessions,
        speakingMinutes,
        highlight:
          result.status === 'ready' ? c.highlight(result.insight.habit.title) : undefined,
      },
      lang
    );
    if (how === 'shared') setFeedback(c.shared);
    else if (how === 'downloaded') setFeedback(c.downloaded);
  };

  return (
    <section className="rounded-3xl border border-[var(--line-hairline)] border-s-4 border-s-[var(--copper)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-[var(--copper)]" />
        <h2 className="text-base font-bold text-[var(--ink-primary)]">{c.title}</h2>
      </div>

      {result.status === 'ready' ? (
        <div className="mt-3 space-y-2">
          <p className="text-xs font-bold text-[var(--copper)]">{c.keystone}</p>
          <p className="text-[15px] font-semibold leading-relaxed text-[var(--ink-primary)]">
            {c.sentence(
              result.insight.habit.title,
              result.insight.withPct,
              result.insight.withoutPct
            )}
          </p>
          {result.insight.companion && (
            <p className="text-sm text-[var(--ink-secondary)]">
              {c.companion(result.insight.companion.habit.title, result.insight.companion.pct)}
            </p>
          )}
          <p className="text-xs text-[var(--ink-muted)]">
            {c.sample(
              result.insight.sampleDays,
              result.insight.daysWith,
              result.insight.daysWithout
            )}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {result.status === 'collecting' ? c.collecting(result.daysLeft) : c.noPattern}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void handleShare()}
          className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
        >
          <Share2 className="h-4 w-4" />
          {c.share}
        </button>
        {feedback && <span className="text-xs font-medium text-[var(--accent)]">{feedback}</span>}
      </div>
    </section>
  );
};
