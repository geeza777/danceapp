export type LessonKind = 'private' | 'couple' | 'group';
// How a student pays. Cash and bank transfer are settled by the teacher outside the app;
// card goes through Stripe (simulated in the prototype).
export type PayMethod = 'cash' | 'transfer' | 'card';
export type PlanTier = 'solo' | 'pro';

export interface Venue {
  id: string;
  name: string;
  address: string;
}

export interface Teacher {
  id: string;
  slug: string;
  name: string;
  headline: string;
  bio: string;
  city: string;
  styles: string[];
  instagram: string;
  payMethods: PayMethod[]; // what students can choose from, at least one
  cardTakes: 'full' | 'deposit'; // for card bookings: whole price or a deposit
  depositPercent: number;
  plan: { tier: PlanTier; trialEndsAt: string }; // the teacher's Ovila subscription (simulated)
  cancellationHours: number;
  lateCancelFeePercent: number;
  minNoticeHours: number;
  bufferMins: number;
  horizonDays: number;
  venues: Venue[];
}

export interface LessonType {
  id: string;
  name: string;
  kind: LessonKind;
  description: string;
  durationMins: number;
  price: number; // pence, per booking (per couple for couple lessons, per person for group)
  capacity: number; // 1 private, 2 couple, n group
  venueId: string;
  active: boolean;
  // group classes run at a fixed weekly time instead of from open availability
  schedule?: { weekday: number; time: string };
  pack?: { count: number; price: number }; // optional lesson bundle
}

export interface AvailabilityRule {
  id: string;
  weekday: number; // 0 = Sunday
  start: string; // HH:MM
  end: string; // HH:MM
  venueId: string;
}

export interface Booking {
  id: string;
  lessonTypeId: string;
  start: string; // ISO
  end: string; // ISO
  studentName: string;
  email: string;
  phone: string;
  partnerName?: string;
  notes?: string;
  status: 'confirmed' | 'cancelled';
  method: PayMethod; // how the student said they'd pay
  payment: 'paid' | 'deposit' | 'unpaid';
  amountPaid: number; // pence
  settledVia?: 'cash' | 'transfer' | 'card'; // set when the teacher marks the rest as received
  total: number; // pence
  createdAt: string;
}

export interface AppState {
  teacher: Teacher;
  lessons: LessonType[];
  availability: AvailabilityRule[];
  bookings: Booking[];
}
