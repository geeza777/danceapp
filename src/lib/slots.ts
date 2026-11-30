import { toMins } from './format';
import { AppState, LessonType, PayMethod } from './types';

export interface Slot {
  start: Date;
  end: Date;
  spotsLeft?: number;
}

const STEP = 15;

/** Days in the booking window that have at least one open slot for this lesson. */
export function openDays(state: AppState, lesson: LessonType, now = new Date()): Date[] {
  const days: Date[] = [];
  for (let i = 0; i < state.teacher.horizonDays; i++) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    if (slotsForDay(state, lesson, d, now).length) days.push(d);
  }
  return days;
}

export function slotsForDay(state: AppState, lesson: LessonType, day: Date, now = new Date()): Slot[] {
  const { teacher, availability, bookings, lessons } = state;
  const earliest = now.getTime() + teacher.minNoticeHours * 3600000;
  const live = bookings.filter((b) => b.status === 'confirmed');

  // Group class: one fixed session per week, limited by capacity.
  if (lesson.kind === 'group' && lesson.schedule) {
    if (day.getDay() !== lesson.schedule.weekday) return [];
    const start = new Date(day);
    const m = toMins(lesson.schedule.time);
    start.setHours(Math.floor(m / 60), m % 60, 0, 0);
    if (start.getTime() < earliest) return [];
    const taken = live.filter((b) => b.lessonTypeId === lesson.id && b.start === start.toISOString()).length;
    const spotsLeft = lesson.capacity - taken;
    if (spotsLeft <= 0) return [];
    return [{ start, end: new Date(start.getTime() + lesson.durationMins * 60000), spotsLeft }];
  }

  // Busy blocks: every confirmed booking plus every scheduled group class that day, padded by the buffer.
  const buffer = teacher.bufferMins * 60000;
  const busy: [number, number][] = live.map((b) => [new Date(b.start).getTime() - buffer, new Date(b.end).getTime() + buffer]);
  lessons
    .filter((l) => l.active && l.kind === 'group' && l.schedule && l.schedule.weekday === day.getDay())
    .forEach((g) => {
      const s = new Date(day);
      const m = toMins(g.schedule!.time);
      s.setHours(Math.floor(m / 60), m % 60, 0, 0);
      busy.push([s.getTime() - buffer, s.getTime() + g.durationMins * 60000 + buffer]);
    });

  const out: Slot[] = [];
  availability
    .filter((r) => r.weekday === day.getDay())
    .forEach((r) => {
      for (let m = toMins(r.start); m + lesson.durationMins <= toMins(r.end); m += STEP) {
        const start = new Date(day);
        start.setHours(Math.floor(m / 60), m % 60, 0, 0);
        const s = start.getTime();
        const e = s + lesson.durationMins * 60000;
        if (s < earliest) continue;
        if (busy.some(([bs, be]) => s < be && e > bs)) continue;
        // show slots on the half hour for a calmer list
        if (m % 30 !== 0) continue;
        out.push({ start, end: new Date(e) });
      }
    });
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** What the student pays at booking. Cash and transfer bookings pay nothing in the app. */
export function amountDueNow(state: AppState, method: PayMethod, total: number) {
  if (method !== 'card') return 0;
  if (state.teacher.cardTakes === 'deposit') return Math.round((total * state.teacher.depositPercent) / 100);
  return total;
}

export const METHOD_LABEL: Record<PayMethod, string> = {
  cash: 'Cash at the lesson',
  transfer: 'Bank transfer',
  card: 'Card now',
};
