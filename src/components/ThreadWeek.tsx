import React from 'react';
import { AppState, Lang } from '../types';
import { formatWeekdayShort, getDayStats } from '../data/seed';
import { getDateOffsetKey } from '../utils/storage';

const COPY: Record<Lang, { title: string; light: string }> = {
  ar: { title: 'خيط أسبوعك', light: 'يوم خفيف' },
  en: { title: 'Your week thread', light: 'Light day' },
  fr: { title: 'Le fil de votre semaine', light: 'Jour léger' },
};

/**
 * «واصل» = connected: the last 7 days as one copper thread, knots sized by
 * completion. Light days get a hollow copper knot.
 */
export const ThreadWeek: React.FC<{ state: AppState; lang: Lang }> = ({ state, lang }) => {
  const c = COPY[lang];
  const keys = Array.from({ length: 7 }, (_, i) => getDateOffsetKey(6 - i));
  const days = keys.map((key) => ({ key, ...getDayStats(state.habits, key, true, state.lightDays) }));
  const W = 560;
  const H = 92;
  const x = (i: number) => 34 + (i / 6) * (W - 68);
  // Higher completion = higher knot (smaller y). RTL: oldest on the right.
  const order = lang === 'ar' ? [...days].reverse() : days;
  const y = (pct: number) => 66 - (pct / 100) * 44;
  const points = order.map((d, i) => `${x(i)},${y(d.total === 0 ? 0 : d.pct)}`).join(' ');

  return (
    <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-5 py-4">
      <p className="text-xs font-bold text-[var(--ink-secondary)]">{c.title}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" role="img" aria-label={c.title}>
        <polyline
          points={points}
          fill="none"
          stroke="var(--copper)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        {order.map((d, i) => (
          <g key={d.key}>
            <circle
              cx={x(i)}
              cy={y(d.total === 0 ? 0 : d.pct)}
              r={d.qualified ? 9 : 6.5}
              fill={d.isLightDay ? 'var(--bg-surface)' : d.qualified ? 'var(--accent)' : 'var(--bg-subtle)'}
              stroke={d.isLightDay ? 'var(--copper)' : 'var(--bg-surface)'}
              strokeWidth="2.5"
            >
              <title>
                {formatWeekdayShort(d.key, lang)} · {d.pct}%{d.isLightDay ? ` · ${c.light}` : ''}
              </title>
            </circle>
            <text
              x={x(i)}
              y={H - 4}
              textAnchor="middle"
              fontSize="13"
              fill="var(--ink-muted)"
              fontFamily="'IBM Plex Sans Arabic', sans-serif"
            >
              {formatWeekdayShort(d.key, lang)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
