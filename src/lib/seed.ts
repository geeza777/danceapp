import { AppState, Booking } from './types';

// Demo teacher: fictional, for the prototype only.
export function seedState(): AppState {
  const venues = [
    { id: 'v1', name: 'Pineapple Studios, Covent Garden', address: '7 Langley St, London WC2H 9JA' },
    { id: 'v2', name: 'Chelsea Community Hall', address: 'Sydney St, London SW3' },
  ];
  const state: AppState = {
    teacher: {
      id: 't1',
      slug: 'sofia',
      name: 'Sofia Marin',
      headline: 'Ballroom & Latin coach · competitor & wedding first dances',
      bio: 'Former international Latin finalist, teaching in London for 9 years. Private coaching for competitors and social dancers, couples’ wedding first dances, and a friendly Thursday beginners’ class.',
      city: 'London',
      styles: ['Latin', 'Ballroom', 'Wedding first dance', 'Salsa'],
      instagram: 'sofia.dances',
      paymentMode: 'online',
      depositPercent: 30,
      cancellationHours: 24,
      lateCancelFeePercent: 50,
      minNoticeHours: 12,
      bufferMins: 15,
      horizonDays: 28,
      venues,
    },
    lessons: [
      {
        id: 'l1', name: 'Private lesson', kind: 'private', durationMins: 45, price: 6500, capacity: 1, venueId: 'v1', active: true,
        description: 'One-to-one coaching, any style. Technique, choreography or competition prep.',
        pack: { count: 5, price: 30000 },
      },
      {
        id: 'l2', name: 'Couple lesson', kind: 'couple', durationMins: 60, price: 9000, capacity: 2, venueId: 'v1', active: true,
        description: 'For partnerships and couples. Price is per couple.',
      },
      {
        id: 'l3', name: 'Wedding first dance', kind: 'couple', durationMins: 60, price: 9500, capacity: 2, venueId: 'v2', active: true,
        description: 'Your song, your story. Most couples book 3–5 sessions before the big day.',
        pack: { count: 4, price: 34000 },
      },
      {
        id: 'l4', name: 'Thursday Latin beginners', kind: 'group', durationMins: 60, price: 1500, capacity: 14, venueId: 'v2', active: true,
        description: 'Cha cha, rumba and jive basics. No partner needed. Drop in any week.',
        schedule: { weekday: 4, time: '19:30' },
      },
    ],
    availability: [
      { id: 'a1', weekday: 1, start: '10:00', end: '14:00', venueId: 'v1' },
      { id: 'a2', weekday: 2, start: '16:00', end: '21:00', venueId: 'v1' },
      { id: 'a3', weekday: 3, start: '10:00', end: '14:00', venueId: 'v1' },
      { id: 'a4', weekday: 4, start: '15:00', end: '19:00', venueId: 'v2' },
      { id: 'a5', weekday: 6, start: '11:00', end: '17:00', venueId: 'v1' },
    ],
    bookings: [],
  };
  state.bookings = demoBookings(state);
  return state;
}

function demoBookings(s: AppState): Booking[] {
  const out: Booking[] = [];
  const people = [
    ['Amelia Clarke', 'l1'], ['James & Priya', 'l3'], ['Daniel Okafor', 'l1'], ['Mia Rossi', 'l2'],
    ['Tom Hughes', 'l4'], ['Hannah Lee', 'l4'], ['Oliver & Grace', 'l3'], ['Chloe Martin', 'l1'],
  ] as const;
  const now = new Date();
  let dayOffset = 1;
  people.forEach(([name, lessonId], i) => {
    const lesson = s.lessons.find((l) => l.id === lessonId)!;
    const d = new Date(now);
    d.setDate(now.getDate() + dayOffset);
    if (lesson.schedule) {
      while (d.getDay() !== lesson.schedule.weekday) d.setDate(d.getDate() + 1);
      const [h, m] = lesson.schedule.time.split(':').map(Number);
      d.setHours(h, m, 0, 0);
    } else {
      d.setHours(i % 2 ? 11 : 17, 0, 0, 0);
      dayOffset += 1;
    }
    const end = new Date(d.getTime() + lesson.durationMins * 60000);
    out.push({
      id: `demo${i}`, lessonTypeId: lesson.id, start: d.toISOString(), end: end.toISOString(),
      studentName: name, email: 'student@example.com', phone: '', status: 'confirmed',
      payment: i % 3 === 2 ? 'deposit' : 'paid', total: lesson.price,
      amountPaid: i % 3 === 2 ? Math.round(lesson.price * 0.3) : lesson.price,
      partnerName: name.includes('&') ? name.split('&')[1].trim() : undefined,
      createdAt: new Date(now.getTime() - (i + 1) * 86400000).toISOString(),
    });
  });
  return out;
}
