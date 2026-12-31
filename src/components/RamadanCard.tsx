import React from 'react';
import { Check, MoonStar, Plus } from 'lucide-react';
import { AppState, Lang } from '../types';
import { ramadanStreak } from '../utils/insights';

export interface RamadanHabitPreset {
  id: string;
  title: string;
  subtitle: string;
  timeHint: string;
}

export const RAMADAN_HABITS: Record<Lang, RamadanHabitPreset[]> = {
  ar: [
    { id: 'h-ramadan-quran', title: 'قرآن / ختمة', subtitle: 'ورد يومي ولو صفحة واحدة', timeHint: 'بعد الفجر' },
    { id: 'h-ramadan-qiyam', title: 'قيام الليل', subtitle: 'ركعتان خفيفتان قبل السحور', timeHint: 'قبل السحور' },
    { id: 'h-ramadan-water', title: 'ماء بعد المغرب', subtitle: 'كوبان بين الإفطار والسحور', timeHint: 'بعد المغرب' },
  ],
  en: [
    { id: 'h-ramadan-quran', title: 'Quran / khatma', subtitle: 'Daily portion, even one page', timeHint: 'After Fajr' },
    { id: 'h-ramadan-qiyam', title: 'Night prayer (qiyam)', subtitle: 'Two light rak‘ahs before suhoor', timeHint: 'Before suhoor' },
    { id: 'h-ramadan-water', title: 'Water after Maghrib', subtitle: 'Two glasses between iftar and suhoor', timeHint: 'After Maghrib' },
  ],
  fr: [
    { id: 'h-ramadan-quran', title: 'Coran / khatma', subtitle: 'Lecture quotidienne, même une page', timeHint: 'Après Fajr' },
    { id: 'h-ramadan-qiyam', title: 'Prière de nuit (qiyam)', subtitle: 'Deux rak‘ahs légères avant le suhoor', timeHint: 'Avant le suhoor' },
    { id: 'h-ramadan-water', title: 'Eau après le Maghrib', subtitle: 'Deux verres entre iftar et suhoor', timeHint: 'Après le Maghrib' },
  ],
};

const COPY: Record<
  Lang,
  {
    title: string;
    desc: string;
    on: string;
    off: string;
    streak: (n: number) => string;
    remindersNote: (morning: string, evening: string) => string;
    workoutNote: string;
    addHabits: string;
    added: string;
    add: string;
  }
> = {
  ar: {
    title: 'وضع رمضان',
    desc: 'تفعّله أنت متى بدأ الشهر عندك. يضبط التذكيرات على أوقات أخفّ، ويقترح عادات الشهر، ويحسب سلسلة خاصة برمضان.',
    on: 'مفعّل',
    off: 'غير مفعّل',
    streak: (n) => `سلسلة رمضان: ${n} ${n === 1 ? 'يوم' : 'أيام'} موصولة`,
    remindersNote: (m, e) => `التذكيرات الآن ${m} و${e} — عدّلها من قسم التذكيرات أعلاه متى شئت، وستعود أوقاتك السابقة عند إيقاف الوضع.`,
    workoutNote: 'الرياضة في رمضان: الحصة بعد الإفطار أخفّ على الجسم.',
    addHabits: 'عادات جاهزة للشهر',
    added: 'مضافة ✓',
    add: 'أضف',
  },
  en: {
    title: 'Ramadan mode',
    desc: 'You switch it on when the month starts for you. It moves reminders to gentler times, suggests month habits, and counts a Ramadan streak.',
    on: 'On',
    off: 'Off',
    streak: (n) => `Ramadan streak: ${n} connected ${n === 1 ? 'day' : 'days'}`,
    remindersNote: (m, e) =>
      `Reminders are now ${m} and ${e} — edit them in the reminders section above anytime; your previous times return when you switch the mode off.`,
    workoutNote: 'Training in Ramadan: sessions after iftar are gentler on the body.',
    addHabits: 'Ready habits for the month',
    added: 'Added ✓',
    add: 'Add',
  },
  fr: {
    title: 'Mode Ramadan',
    desc: 'Vous l’activez quand le mois commence pour vous. Il déplace les rappels à des heures plus douces, propose des habitudes du mois et compte une série spéciale Ramadan.',
    on: 'Activé',
    off: 'Désactivé',
    streak: (n) => `Série Ramadan : ${n} ${n === 1 ? 'jour' : 'jours'} de suite`,
    remindersNote: (m, e) =>
      `Rappels actuels : ${m} et ${e} — modifiables ci-dessus ; vos anciens horaires reviennent à la désactivation.`,
    workoutNote: 'Sport pendant Ramadan : la séance après l’iftar est plus douce pour le corps.',
    addHabits: 'Habitudes prêtes pour le mois',
    added: 'Ajoutée ✓',
    add: 'Ajouter',
  },
};

interface Props {
  state: AppState;
  lang: Lang;
  onToggleRamadan: () => void;
  onAddRamadanHabit: (preset: RamadanHabitPreset) => void;
}

export const RamadanCard: React.FC<Props> = ({ state, lang, onToggleRamadan, onAddRamadanHabit }) => {
  const c = COPY[lang];
  const enabled = Boolean(state.ramadanMode?.enabled);
  const streak = ramadanStreak(state);
  const existingIds = new Set(state.habits.map((h) => h.id));
  const existingTitles = new Set(state.habits.map((h) => h.title.trim().toLowerCase()));

  return (
    <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
            <MoonStar className="h-4 w-4 text-[var(--copper)]" />
            {c.title}
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                enabled
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
              }`}
            >
              {enabled ? c.on : c.off}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{c.desc}</p>
        </div>
        <button
          type="button"
          onClick={onToggleRamadan}
          aria-pressed={enabled}
          aria-label={c.title}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            enabled ? 'bg-[var(--accent)]' : 'bg-[var(--bg-subtle)]'
          }`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
              enabled ? 'end-1' : 'start-1'
            }`}
          />
        </button>
      </div>

      {enabled && (
        <div className="space-y-3 border-t border-[var(--line-hairline)] pt-4">
          <p className="text-sm font-bold text-[var(--accent)]">{c.streak(streak)}</p>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
            {c.remindersNote(state.user.morningReminder, state.user.eveningReminder)}
          </p>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{c.workoutNote}</p>
          <div className="space-y-2">
            <p className="text-xs font-bold text-[var(--ink-primary)]">{c.addHabits}</p>
            {RAMADAN_HABITS[lang].map((preset) => {
              const already =
                existingIds.has(preset.id) || existingTitles.has(preset.title.trim().toLowerCase());
              return (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-canvas)] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                      {preset.title}
                    </p>
                    <p className="truncate text-xs text-[var(--ink-muted)]">
                      {preset.subtitle} · {preset.timeHint}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={already}
                    onClick={() => onAddRamadanHabit(preset)}
                    className={`flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl px-3 text-xs font-semibold transition ${
                      already
                        ? 'text-[var(--accent)]'
                        : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                    }`}
                  >
                    {already ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    {already ? c.added : c.add}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
