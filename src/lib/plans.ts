import { PlanTier } from './types';

// Proposed teacher subscription. Prices are a starting point to test in teacher interviews.
// Sold on the web, so Apple's in-app purchase cut never applies to it.
export const TRIAL_DAYS = 30;

export const PLANS: Record<PlanTier, { name: string; monthly: number; yearly: number; pitch: string; features: string[] }> = {
  solo: {
    name: 'Solo',
    monthly: 1200,
    yearly: 12000,
    pitch: 'Everything one teacher needs to stop booking by DM.',
    features: [
      'Booking link and website embed',
      'Unlimited lessons, students and bookings',
      'Cash and bank transfer tracking: see who still owes you',
      'Card payments by Stripe, with no Ovila fee on top',
      'Couple lessons, lesson packs and group classes',
      'Email confirmations and reminders',
    ],
  },
  pro: {
    name: 'Pro',
    monthly: 2400,
    yearly: 24000,
    pitch: 'For full diaries across several studios.',
    features: [
      'Everything in Solo',
      'Card deposits and late-cancel fees charged for you',
      'Text message reminders, and payment reminders for cash and transfer',
      'Google and Apple Calendar sync',
      'Waiting lists for full group classes',
      'No Ovila branding on your page',
    ],
  },
};

export const daysLeft = (iso: string, now = new Date()) => Math.max(0, Math.ceil((new Date(iso).getTime() - now.getTime()) / 86400000));
