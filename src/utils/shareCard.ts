import { Lang } from '../types';

export interface ShareCardData {
  streak: number;
  daysCounted: number;
  workoutSessions: number;
  speakingMinutes: number;
  /** e.g. the keystone habit title, optional */
  highlight?: string;
}

const COPY: Record<
  Lang,
  { title: string; sub: string; streak: string; days: string; sessions: string; speaking: string; min: string; footer: string }
> = {
  ar: {
    title: 'أسبوعي مع واصل',
    sub: 'الاستمرارية أهم من الكمال',
    streak: 'يومًا موصولًا',
    days: 'أيام محتسبة',
    sessions: 'حصص رياضة',
    speaking: 'دقيقة كلام',
    min: 'د',
    footer: 'waselup.vercel.app',
  },
  en: {
    title: 'My week with Wasel',
    sub: 'Steady rhythm beats perfection',
    streak: 'day streak',
    days: 'days counted',
    sessions: 'workouts',
    speaking: 'speaking minutes',
    min: 'min',
    footer: 'waselup.vercel.app',
  },
  fr: {
    title: 'Ma semaine avec Wasel',
    sub: 'La régularité compte plus que la perfection',
    streak: 'jours de suite',
    days: 'jours validés',
    sessions: 'séances de sport',
    speaking: 'minutes de parole',
    min: 'min',
    footer: 'waselup.vercel.app',
  },
};

/** Draws the weekly card (1080×1350, Instagram-friendly) entirely on-device. */
export function drawWeeklyCard(data: ShareCardData, lang: Lang): HTMLCanvasElement {
  const c = COPY[lang];
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const rtl = lang === 'ar';
  ctx.direction = rtl ? 'rtl' : 'ltr';

  // Sidi Bou Said blue → white, copper thread
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0b4f71');
  grad.addColorStop(0.55, '#0b6fa4');
  grad.addColorStop(1, '#fdfcf8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 92px "Readex Pro", "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(rtl ? 'واصل' : 'Wasel', W / 2, 190);
  ctx.font = '600 54px "Readex Pro", "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(c.title, W / 2, 300);
  ctx.font = '400 38px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(c.sub, W / 2, 368);

  // Copper thread with 7 knots (the week)
  ctx.strokeStyle = '#d29a5b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const x = 120 + (i / 60) * (W - 240);
    const y = 500 + Math.sin((i / 60) * Math.PI * 2) * 42;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const x = 120 + (i / 6) * (W - 240);
    const y = 500 + Math.sin((i / 6) * Math.PI * 2) * 42;
    ctx.beginPath();
    ctx.arc(x, y, i < data.daysCounted ? 24 : 16, 0, Math.PI * 2);
    ctx.fillStyle = i < data.daysCounted ? '#d29a5b' : 'rgba(255,255,255,0.55)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }

  const stats: Array<[string, string]> = [
    [String(data.streak), c.streak],
    [`${data.daysCounted}/7`, c.days],
    [String(data.workoutSessions), c.sessions],
    [`${data.speakingMinutes} ${c.min}`, c.speaking],
  ];
  const cardY = 650;
  const cardH = 330;
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.roundRect(90, cardY, W - 180, cardH, 44);
  ctx.fill();
  stats.forEach(([value, label], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = rtl ? W - 90 - (W - 180) / 4 - col * ((W - 180) / 2) : 90 + (W - 180) / 4 + col * ((W - 180) / 2);
    const cy = cardY + 105 + row * 160;
    ctx.fillStyle = '#0b4f71';
    ctx.font = '700 76px "Readex Pro", "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(value, cx, cy);
    ctx.fillStyle = '#5b7a89';
    ctx.font = '500 36px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(label, cx, cy + 56);
  });

  if (data.highlight) {
    ctx.fillStyle = '#12303f';
    ctx.font = '600 40px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(data.highlight, W / 2, 1085, W - 200);
  }

  ctx.fillStyle = '#0b4f71';
  ctx.font = '600 42px "IBM Plex Mono", monospace';
  ctx.direction = 'ltr';
  ctx.fillText(c.footer, W / 2, 1245);
  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

/**
 * Shares the card via the native share sheet when file sharing is supported,
 * otherwise downloads the PNG. Returns how it was delivered.
 */
export async function shareWeeklyCard(
  data: ShareCardData,
  lang: Lang
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const canvas = drawWeeklyCard(data, lang);
  const blob = await canvasToBlob(canvas);
  if (!blob) return 'cancelled';
  const file = new File([blob], 'wasel-week.png', { type: 'image/png' });
  const nav = navigator as Navigator & {
    canShare?: (d: { files: File[] }) => boolean;
    share?: (d: { files: File[]; title?: string }) => Promise<void>;
  };
  if (nav.canShare && nav.share && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: COPY[lang].title });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
      // fall through to download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wasel-week.png';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
