import React from 'react';
import { BookAudio } from 'lucide-react';
import { Lang } from '../types';
import { SpeakingTake } from '../utils/recordingStore';
import { RATING_KEYS, RATING_LABELS } from '../data/speakingCoach';
import { MediaPlayer } from './MediaPlayer';

const COPY: Record<
  Lang,
  {
    title: string;
    sub: string;
    before: string;
    after: string;
    empty: string;
    oneOnly: string;
    noRatings: string;
    play: string;
    pause: string;
    error: string;
  }
> = {
  ar: {
    title: 'دفتر الصوت: قبل وبعد',
    sub: 'أول تسجيل لك مقابل أحدث تسجيل — اسمع الفرق بنفسك. يبقى كل شيء على جهازك.',
    before: 'قبل',
    after: 'بعد',
    empty: 'سجّل أول دقيقة كلام، وستبدأ هنا حكاية صوتك.',
    oneOnly: 'عندك تسجيل واحد حتى الآن. سجّل آخر بعد أيام لتسمع الفرق بين قبل وبعد.',
    noRatings: 'قيّم تسجيلاتك بعد كل مرة لتظهر هنا فروق الطلاقة والوضوح والثقة.',
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    error: 'تعذّر تشغيل هذا التسجيل.',
  },
  en: {
    title: 'Voice diary: before & after',
    sub: 'Your first take next to your most recent one — hear the difference yourself. Everything stays on your device.',
    before: 'Before',
    after: 'After',
    empty: 'Record your first speaking minute and your voice story starts here.',
    oneOnly: 'You have one take so far. Record another in a few days to hear before vs after.',
    noRatings: 'Rate your takes after each session and fluency/clarity/confidence differences will show here.',
    play: 'Play',
    pause: 'Pause',
    error: 'Could not play this recording.',
  },
  fr: {
    title: 'Journal vocal : avant / après',
    sub: 'Votre premier enregistrement à côté du plus récent — entendez la différence. Tout reste sur votre appareil.',
    before: 'Avant',
    after: 'Après',
    empty: 'Enregistrez votre première minute de parole et votre histoire vocale commence ici.',
    oneOnly: 'Vous avez un seul enregistrement. Faites-en un autre dans quelques jours pour comparer.',
    noRatings: 'Notez vos enregistrements après chaque séance pour voir ici les écarts de fluidité, clarté et assurance.',
    play: 'Lecture',
    pause: 'Pause',
    error: 'Lecture impossible.',
  },
};

const LOCALE: Record<Lang, string> = { ar: 'ar-TN', en: 'en-US', fr: 'fr-FR' };

/**
 * Picks the earliest take and the most recent take of similar duration
 * (within ±20s when possible) so the comparison is fair.
 */
export function pickBeforeAfter(takes: SpeakingTake[]): {
  before: SpeakingTake;
  after: SpeakingTake;
} | null {
  if (takes.length < 2) return null;
  const sorted = [...takes].sort((a, b) => a.createdAt - b.createdAt);
  const before = sorted[0];
  const rest = sorted.slice(1);
  const similar = rest.filter((tk) => Math.abs(tk.durationSec - before.durationSec) <= 20);
  const after = (similar.length > 0 ? similar : rest)[(similar.length > 0 ? similar : rest).length - 1];
  return { before, after };
}

interface Props {
  takes: SpeakingTake[];
  lang: Lang;
}

export const VoiceDiary: React.FC<Props> = ({ takes, lang }) => {
  const c = COPY[lang];
  const pair = pickBeforeAfter(takes);

  const fmtDate = (tk: SpeakingTake) =>
    new Date(tk.createdAt).toLocaleDateString(LOCALE[lang], {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const ratingRows = pair
    ? RATING_KEYS.map((key) => ({
        key,
        label: RATING_LABELS[lang][key],
        before: pair.before.ratings?.[key],
        after: pair.after.ratings?.[key],
      })).filter((r) => typeof r.before === 'number' || typeof r.after === 'number')
    : [];

  const side = (label: string, tk: SpeakingTake) => (
    <div className="min-w-0 flex-1 space-y-2 rounded-2xl bg-[var(--bg-canvas)] p-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-bold text-[var(--copper)]">{label}</span>
        <span className="text-[11px] text-[var(--ink-muted)]">{fmtDate(tk)}</span>
      </div>
      <p className="truncate text-xs text-[var(--ink-secondary)]" title={tk.topicText}>
        {tk.topicText}
      </p>
      <MediaPlayer
        blob={tk.blob}
        kind={tk.kind === 'video' ? 'video' : 'audio'}
        durationSec={tk.durationSec}
        labels={{ play: c.play, pause: c.pause, error: c.error }}
        compact
      />
    </div>
  );

  return (
    <section className="space-y-3 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="flex items-start gap-2.5">
        <BookAudio className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
        <div>
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">{c.title}</h3>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{c.sub}</p>
        </div>
      </div>

      {!pair ? (
        <p className="rounded-2xl bg-[var(--bg-canvas)] px-4 py-5 text-center text-sm text-[var(--ink-muted)]">
          {takes.length === 0 ? c.empty : c.oneOnly}
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            {side(c.before, pair.before)}
            {side(c.after, pair.after)}
          </div>
          {ratingRows.length > 0 ? (
            <ul className="space-y-1.5">
              {ratingRows.map((r) => {
                const diff =
                  typeof r.before === 'number' && typeof r.after === 'number'
                    ? r.after - r.before
                    : null;
                return (
                  <li
                    key={r.key}
                    className="flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]"
                  >
                    <span className="truncate">{r.label}</span>
                    <span className="shrink-0 font-mono tabular-nums" dir="ltr">
                      {r.before ?? '—'} → {r.after ?? '—'}
                      {diff !== null && diff !== 0 && (
                        <span
                          className={`ms-1.5 font-bold ${diff > 0 ? 'text-[var(--accent)]' : 'text-amber-500'}`}
                        >
                          ({diff > 0 ? `+${diff}` : diff})
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-[var(--ink-muted)]">{c.noRatings}</p>
          )}
        </>
      )}
    </section>
  );
};
