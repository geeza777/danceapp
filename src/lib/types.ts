export type LessonKind = 'private' | 'couple' | 'group';
export type PaymentMode = 'online' | 'deposit' | 'in_person';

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
  paymentMode: PaymentMode;
  depositPercent: number;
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
  payment: 'paid' | 'deposit' | 'unpaid';
  amountPaid: number; // pence
  total: number; // pence
  createdAt: string;
}

export interface AppState {
  teacher: Teacher;
  lessons: LessonType[];
  availability: AvailabilityRule[];
  bookings: Booking[];
}
